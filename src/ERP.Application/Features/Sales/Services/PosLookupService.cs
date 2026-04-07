using ERP.Application.Features.Sales.DTOs;
using ERP.Domain.Catalog.Enums;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Sales.Services;

public class PosLookupService(AppDbContext db) : IPosLookupService
{
    public async Task<ProductLookupResult?> LookupByBarcodeAsync(string barcode, Guid storeId, CancellationToken ct = default)
    {
        // 1. Check weighted barcode (prefix 2x)
        if (barcode.Length >= 7 && barcode.StartsWith("2"))
        {
            var weightedResult = await TryParseWeightedBarcodeAsync(barcode, storeId, ct);
            if (weightedResult != null) return weightedResult;
        }

        // 2. Try product barcode
        var productBarcode = await db.ProductBarcodes
            .Include(b => b.Product).ThenInclude(p => p.TaxProfile)
            .FirstOrDefaultAsync(b => b.Barcode == barcode, ct);

        if (productBarcode != null)
        {
            var product = productBarcode.Product;
            if (product.ProductType == ProductType.Bundle)
                return await BuildBundleLookupAsync(product, barcode, storeId, ct);

            var taxRate = product.TaxProfile?.TaxRate ?? 0;
            var unitPrice = await GetProductPriceAsync(product.Id, ct);
            return new ProductLookupResult(
                product.Id, null, product.Name, null, barcode,
                product.ProductType, unitPrice, taxRate,
                product.ProductType == ProductType.Weighted, null, null, null);
        }

        // 3. Try variant barcode
        var variantBarcode = await db.ProductVariantBarcodes
            .Include(vb => vb.ProductVariant).ThenInclude(v => v.ParentProduct).ThenInclude(p => p.TaxProfile)
            .FirstOrDefaultAsync(vb => vb.Barcode == barcode, ct);

        if (variantBarcode != null)
        {
            var variant = variantBarcode.ProductVariant;
            var product = variant.ParentProduct;
            var taxRate = product.TaxProfile?.TaxRate ?? 0;
            var unitPrice = await GetProductPriceAsync(product.Id, ct);
            return new ProductLookupResult(
                product.Id, variant.Id, product.Name, variant.Name, barcode,
                ProductType.Variant, unitPrice, taxRate, false, null, null, null);
        }

        return null;
    }

    private async Task<decimal> GetProductPriceAsync(Guid productId, CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var price = await db.Set<Domain.Features.Pricing.Entities.PriceListItem>()
            .Include(pli => pli.PriceList)
            .Where(pli => pli.ProductId == productId
                          && pli.PriceList.IsActive
                          && pli.EffectiveFrom <= now
                          && (pli.EffectiveTo == null || pli.EffectiveTo > now))
            .OrderByDescending(pli => pli.PriceList.IsDefault)
            .ThenByDescending(pli => pli.EffectiveFrom)
            .Select(pli => (decimal?)pli.UnitPrice)
            .FirstOrDefaultAsync(ct);
        return price ?? 0;
    }

    private async Task<ProductLookupResult?> TryParseWeightedBarcodeAsync(string barcode, Guid storeId, CancellationToken ct)
    {
        // Weighted barcode format: 2PPPPP WWWWW C (EAN-13)
        // P = product code (5 digits), W = weight (5 digits, last 3 decimals), C = check digit
        if (barcode.Length < 13) return null;

        var productCode = barcode.Substring(1, 5);
        var weightRaw = barcode.Substring(6, 5);

        if (!int.TryParse(weightRaw, out var weightInt)) return null;
        var weight = weightInt / 1000m;

        // Find product by code
        var product = await db.Products
            .Include(p => p.TaxProfile)
            .FirstOrDefaultAsync(p => p.Code == productCode && p.ProductType == ProductType.Weighted, ct);

        if (product == null) return null;

        var taxRate = product.TaxProfile?.TaxRate ?? 0;

        var unitPrice = await GetProductPriceAsync(product.Id, ct);
        return new ProductLookupResult(
            product.Id, null, product.Name, null, barcode,
            ProductType.Weighted, unitPrice, taxRate, true, weight, null, null);
    }

    public async Task<List<ProductLookupResult>> SearchAsync(string query, CancellationToken ct = default)
    {
        var pattern = $"%{query}%";
        var products = await db.Products
            .Include(p => p.TaxProfile)
            .Include(p => p.Barcodes)
            .Where(p => p.IsActive && (EF.Functions.ILike(p.Name, pattern) || EF.Functions.ILike(p.Code, pattern) || p.Barcodes.Any(b => b.Barcode.Contains(query))))
            .Take(20)
            .ToListAsync(ct);

        // Fiyat listesinden fiyatları çek
        var productIds = products.Select(p => p.Id).ToList();
        var now = DateTime.UtcNow;
        var priceMap = (await db.Set<Domain.Features.Pricing.Entities.PriceListItem>()
            .Include(pli => pli.PriceList)
            .Where(pli => productIds.Contains(pli.ProductId)
                          && pli.PriceList.IsActive
                          && pli.EffectiveFrom <= now
                          && (pli.EffectiveTo == null || pli.EffectiveTo > now))
            .OrderByDescending(pli => pli.PriceList.IsDefault)
            .ThenByDescending(pli => pli.EffectiveFrom)
            .ToListAsync(ct))
            .GroupBy(pli => pli.ProductId)
            .ToDictionary(g => g.Key, g => g.First().UnitPrice);

        return products.Select(p => new ProductLookupResult(
            p.Id, null, p.Name, null,
            p.Barcodes.FirstOrDefault(b => b.IsDefault)?.Barcode ?? p.Barcodes.FirstOrDefault()?.Barcode,
            p.ProductType, priceMap.GetValueOrDefault(p.Id, 0), p.TaxProfile?.TaxRate ?? 0,
            p.ProductType == ProductType.Weighted, null, null, null
        )).ToList();
    }

    public async Task<List<QuickProductDto>> GetQuickProductsAsync(Guid? categoryId, CancellationToken ct = default)
    {
        var query = db.Products
            .Include(p => p.TaxProfile)
            .Include(p => p.Barcodes)
            .Include(p => p.PrimaryUnit)
            .Include(p => p.Images)
            .Where(p => p.IsActive);

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        var products = await query
            .OrderBy(p => p.Name)
            .Take(50)
            .ToListAsync(ct);

        // Fiyat listesinden fiyatları çek (default veya ilk aktif)
        var productIds = products.Select(p => p.Id).ToList();
        var now = DateTime.UtcNow;
        var prices = await db.Set<Domain.Features.Pricing.Entities.PriceListItem>()
            .Include(pli => pli.PriceList)
            .Where(pli => productIds.Contains(pli.ProductId)
                          && pli.PriceList.IsActive
                          && pli.EffectiveFrom <= now
                          && (pli.EffectiveTo == null || pli.EffectiveTo > now))
            .OrderByDescending(pli => pli.PriceList.IsDefault)
            .ThenByDescending(pli => pli.EffectiveFrom)
            .ToListAsync(ct);

        var priceMap = prices
            .GroupBy(pli => pli.ProductId)
            .ToDictionary(g => g.Key, g => g.First().UnitPrice);

        return products.Select(p => new QuickProductDto(
            p.Id,
            p.Name,
            p.Barcodes.FirstOrDefault(b => b.IsDefault)?.Barcode ?? p.Barcodes.FirstOrDefault()?.Barcode,
            priceMap.GetValueOrDefault(p.Id, 0),
            p.TaxProfile?.TaxRate ?? 0,
            p.PrimaryUnit?.Symbol,
            p.CategoryId,
            p.Images.FirstOrDefault(i => i.IsDefault)?.ImageUrl
        )).ToList();
    }

    private async Task<ProductLookupResult> BuildBundleLookupAsync(
        Domain.Catalog.Entities.Product product, string barcode, Guid storeId, CancellationToken ct)
    {
        var bundle = await db.ProductBundles
            .Include(b => b.Lines).ThenInclude(l => l.ComponentProduct)
            .FirstOrDefaultAsync(b => b.BundleProductId == product.Id && b.IsActive, ct);

        var components = new List<BundleComponentInfo>();
        if (bundle != null)
        {
            foreach (var line in bundle.Lines)
            {
                var available = await db.InventoryBalances
                    .Where(ib => ib.ProductId == line.ComponentProductId
                                 && ib.LocationId == storeId)
                    .SumAsync(ib => ib.Quantity - ib.ReservedQuantity, ct);

                components.Add(new BundleComponentInfo(
                    line.ComponentProductId,
                    line.ComponentVariantId,
                    line.ComponentProduct.Name,
                    line.Quantity,
                    available));
            }
        }

        var taxRate = product.TaxProfile?.TaxRate ?? 0;
        return new ProductLookupResult(
            product.Id, null, product.Name, null, barcode,
            ProductType.Bundle, 0, taxRate, false, null, null, components);
    }
}
