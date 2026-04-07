using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class ProductService(DbContext db) : IProductService
{
    // ── Product CRUD ──

    public async Task<PagedResult<ProductListDto>> GetPagedAsync(
        PagedRequest request, Guid? categoryId = null, Guid? brandId = null,
        string? productType = null, Guid? tagId = null, CancellationToken ct = default)
    {
        var query = db.Set<Product>()
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.PrimaryUnit)
            .Include(p => p.Barcodes)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.ToLower();
            query = query.Where(p =>
                EF.Functions.ILike(p.Name, $"%{term}%") ||
                EF.Functions.ILike(p.Code, $"%{term}%") ||
                p.Barcodes.Any(b => EF.Functions.ILike(b.Barcode, $"%{term}%")));
        }

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);
        if (brandId.HasValue)
            query = query.Where(p => p.BrandId == brandId.Value);
        if (!string.IsNullOrWhiteSpace(productType) && Enum.TryParse<ProductType>(productType, true, out var pt))
            query = query.Where(p => p.ProductType == pt);
        if (tagId.HasValue)
            query = query.Where(p => p.TagMappings.Any(tm => tm.TagId == tagId.Value));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(p => new ProductListDto(
                p.Id, p.Code, p.Name, p.ProductType.ToString(),
                p.Barcodes.Where(b => b.IsDefault).Select(b => b.Barcode).FirstOrDefault(),
                p.Category.Name, p.Brand != null ? p.Brand.Name : null,
                p.PrimaryUnit.Symbol, p.IsActive, p.ImageUrl))
            .ToListAsync(ct);

        return new PagedResult<ProductListDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = request.PageNumber, PageSize = request.PageSize
        };
    }

    public async Task<ProductDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var p = await db.Set<Product>()
            .Include(x => x.Category)
            .Include(x => x.Brand)
            .Include(x => x.PrimaryUnit)
            .Include(x => x.TaxProfile)
            .Include(x => x.StockPolicy)
            .Include(x => x.Barcodes).ThenInclude(b => b.Unit)
            .Include(x => x.Variants).ThenInclude(v => v.VariantValues).ThenInclude(vv => vv.Attribute)
            .Include(x => x.Variants).ThenInclude(v => v.VariantValues).ThenInclude(vv => vv.AttributeValue)
            .Include(x => x.Variants).ThenInclude(v => v.Barcodes)
            .Include(x => x.Suppliers).ThenInclude(s => s.Supplier)
            .Include(x => x.TagMappings).ThenInclude(tm => tm.Tag)
            .Include(x => x.Images)
            .AsSplitQuery()
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (p is null) return null;

        var bundleLines = p.ProductType == ProductType.Bundle
            ? await GetBundleLinesAsync(id, ct)
            : [];

        return new ProductDetailDto(
            p.Id, p.Code, p.Name, p.Description,
            p.ProductType.ToString(), p.CategoryId, p.Category.Name,
            p.BrandId, p.Brand?.Name, p.PrimaryUnitId, p.PrimaryUnit.Name, p.PrimaryUnit.Symbol,
            p.TaxProfileId, p.TaxProfile?.Name, p.TaxProfile?.TaxRate,
            p.IsActive, p.ImageUrl, p.SortOrder,
            p.StockPolicy is not null ? MapStockPolicy(p.StockPolicy) : null,
            p.Barcodes.Select(b => new ProductBarcodeDto(b.Id, b.Barcode, b.UnitId, b.Unit?.Name, b.BarcodeType.ToString(), b.IsDefault, b.Quantity)).ToList(),
            p.Variants.Select(MapVariant).ToList(),
            bundleLines,
            p.Suppliers.Select(s => new ProductSupplierDto(s.Id, s.SupplierId, s.Supplier?.Name ?? "", s.SupplierProductCode, s.LeadTimeDays, s.MinOrderQuantity, s.LastPurchasePrice, s.IsPreferred)).ToList(),
            p.TagMappings.Select(tm => new ProductTagDto(tm.Tag.Id, tm.Tag.Name, tm.Tag.Color)).ToList(),
            p.Images.OrderBy(i => i.SortOrder).Select(i => new ProductImageDto(i.Id, i.ProductVariantId, i.ImageUrl, i.ThumbnailUrl, i.SortOrder, i.IsDefault)).ToList());
    }

    public async Task<ProductDetailDto> CreateAsync(CreateProductRequest request, CancellationToken ct = default)
    {
        var lastCode = await db.Set<Product>()
            .IgnoreQueryFilters()
            .OrderByDescending(p => p.Code)
            .Select(p => p.Code)
            .FirstOrDefaultAsync(ct);

        var nextNumber = 1;
        if (lastCode is not null && lastCode.StartsWith("PRD-") && int.TryParse(lastCode[4..], out var n))
            nextNumber = n + 1;

        var entity = new Product
        {
            Code = $"PRD-{nextNumber:D6}",
            Name = request.Name,
            Description = request.Description,
            ProductType = request.ProductType,
            CategoryId = request.CategoryId,
            BrandId = request.BrandId,
            PrimaryUnitId = request.PrimaryUnitId,
            TaxProfileId = request.TaxProfileId,
            IsActive = request.IsActive,
            ImageUrl = request.ImageUrl,
            SortOrder = request.SortOrder
        };

        db.Set<Product>().Add(entity);

        // Auto-create default stock policy
        var stockPolicy = new ProductStockPolicy
        {
            ProductId = entity.Id,
            CostingMethod = CostingMethod.WeightedAverage,
            ExpiryAction = ExpiryAction.Warn
        };
        db.Set<ProductStockPolicy>().Add(stockPolicy);

        // Auto-create bundle if Bundle type
        if (request.ProductType == ProductType.Bundle)
        {
            db.Set<ProductBundle>().Add(new ProductBundle { BundleProductId = entity.Id });
        }

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task<ProductDetailDto> UpdateAsync(Guid id, UpdateProductRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Product>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Product {id} not found");

        entity.Name = request.Name;
        entity.Description = request.Description;
        entity.CategoryId = request.CategoryId;
        entity.BrandId = request.BrandId;
        entity.PrimaryUnitId = request.PrimaryUnitId;
        entity.TaxProfileId = request.TaxProfileId;
        entity.IsActive = request.IsActive;
        entity.ImageUrl = request.ImageUrl;
        entity.SortOrder = request.SortOrder;

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Product>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Product {id} not found");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<List<ProductLookupDto>> SearchLookupAsync(string? search, CancellationToken ct = default)
    {
        var query = db.Set<Product>()
            .Where(p => p.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.ToLower();
            query = query.Where(p =>
                EF.Functions.ILike(p.Name, $"%{term}%") ||
                EF.Functions.ILike(p.Code, $"%{term}%") ||
                p.Barcodes.Any(b => EF.Functions.ILike(b.Barcode, $"%{term}%")));
        }

        return await query
            .OrderBy(p => p.Name)
            .Take(50)
            .Select(p => new ProductLookupDto(
                p.Id, p.Code, p.Name,
                p.Barcodes.Where(b => b.IsDefault).Select(b => b.Barcode).FirstOrDefault(),
                p.ProductType.ToString()))
            .ToListAsync(ct);
    }

    public async Task<ProductByBarcodeDto?> GetByBarcodeAsync(string barcode, CancellationToken ct = default)
    {
        // Try product barcode
        var pb = await db.Set<ProductBarcode>()
            .Include(b => b.Product).ThenInclude(p => p.PrimaryUnit)
            .FirstOrDefaultAsync(b => b.Barcode == barcode, ct);

        if (pb is not null)
        {
            decimal? weight = pb.Product.ProductType == ProductType.Weighted
                ? ParseWeightFromBarcode(barcode)
                : null;

            return new ProductByBarcodeDto(
                pb.ProductId, null, pb.Product.Code, pb.Product.Name,
                pb.Product.ProductType.ToString(), pb.Product.PrimaryUnit.Symbol,
                pb.Product.PrimaryUnit.IsDecimal, weight);
        }

        // Try variant barcode
        var vb = await db.Set<ProductVariantBarcode>()
            .Include(b => b.ProductVariant).ThenInclude(v => v.ParentProduct).ThenInclude(p => p.PrimaryUnit)
            .FirstOrDefaultAsync(b => b.Barcode == barcode, ct);

        if (vb is not null)
        {
            return new ProductByBarcodeDto(
                vb.ProductVariant.ParentProductId, vb.ProductVariantId,
                vb.ProductVariant.ParentProduct.Code, vb.ProductVariant.Name,
                vb.ProductVariant.ParentProduct.ProductType.ToString(),
                vb.ProductVariant.ParentProduct.PrimaryUnit.Symbol,
                vb.ProductVariant.ParentProduct.PrimaryUnit.IsDecimal, null);
        }

        // Try weighted barcode parse (prefix 2X)
        if (barcode.Length == 13 && barcode.StartsWith('2'))
        {
            var productCode = barcode[2..6];
            var weight = ParseWeightFromBarcode(barcode);

            var product = await db.Set<ProductBarcode>()
                .Include(b => b.Product).ThenInclude(p => p.PrimaryUnit)
                .Where(b => b.Product.ProductType == ProductType.Weighted)
                .FirstOrDefaultAsync(b => b.Barcode.Contains(productCode), ct);

            if (product is not null)
            {
                return new ProductByBarcodeDto(
                    product.ProductId, null, product.Product.Code, product.Product.Name,
                    product.Product.ProductType.ToString(), product.Product.PrimaryUnit.Symbol,
                    product.Product.PrimaryUnit.IsDecimal, weight);
            }
        }

        return null;
    }

    // ── Stock Policy ──

    public async Task<StockPolicyDto?> GetStockPolicyAsync(Guid productId, CancellationToken ct = default)
    {
        var sp = await db.Set<ProductStockPolicy>()
            .FirstOrDefaultAsync(s => s.ProductId == productId, ct);
        return sp is null ? null : MapStockPolicy(sp);
    }

    public async Task<StockPolicyDto> UpdateStockPolicyAsync(Guid productId, UpdateStockPolicyRequest request, CancellationToken ct = default)
    {
        if (!await db.Set<Product>().AnyAsync(p => p.Id == productId, ct))
            throw new KeyNotFoundException($"Product {productId} not found");

        var sp = await db.Set<ProductStockPolicy>()
            .FirstOrDefaultAsync(s => s.ProductId == productId, ct);

        if (sp is null)
        {
            sp = new ProductStockPolicy { ProductId = productId };
            db.Set<ProductStockPolicy>().Add(sp);
        }

        sp.CostingMethod = request.CostingMethod;
        sp.LotTrackingRequired = request.LotTrackingRequired;
        sp.ExpiryTrackingRequired = request.ExpiryTrackingRequired;
        sp.NegativeStockAllowed = request.NegativeStockAllowed;
        sp.MinStockLevel = request.MinStockLevel;
        sp.MaxStockLevel = request.MaxStockLevel;
        sp.ReorderPoint = request.ReorderPoint;
        sp.ReorderQuantity = request.ReorderQuantity;
        sp.ShelfLifeDays = request.ShelfLifeDays;
        sp.ShelfLifeWarningDays = request.ShelfLifeWarningDays;
        sp.ExpiryAction = request.ExpiryAction;
        sp.LeadTimeDays = request.LeadTimeDays;

        await db.SaveChangesAsync(ct);
        return MapStockPolicy(sp);
    }

    // ── Barcodes ──

    public async Task<ProductBarcodeDto> AddBarcodeAsync(Guid productId, CreateBarcodeRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<Product>().FindAsync([productId], ct)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        var exists = await db.Set<ProductBarcode>().AnyAsync(b => b.Barcode == request.Barcode, ct);
        if (exists) throw new InvalidOperationException($"Barcode {request.Barcode} already exists");

        if (request.IsDefault)
            await ClearDefaultBarcodes(productId, ct);

        var entity = new ProductBarcode
        {
            ProductId = productId, Barcode = request.Barcode,
            UnitId = request.UnitId, BarcodeType = request.BarcodeType, IsDefault = request.IsDefault,
            Quantity = request.Quantity
        };
        db.Set<ProductBarcode>().Add(entity);
        await db.SaveChangesAsync(ct);

        var unitName = entity.UnitId.HasValue
            ? (await db.Set<ProductUnit>().FindAsync([entity.UnitId.Value], ct))?.Name
            : null;
        return new ProductBarcodeDto(entity.Id, entity.Barcode, entity.UnitId, unitName, entity.BarcodeType.ToString(), entity.IsDefault, entity.Quantity);
    }

    public async Task RemoveBarcodeAsync(Guid productId, Guid barcodeId, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductBarcode>()
            .FirstOrDefaultAsync(b => b.Id == barcodeId && b.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Barcode {barcodeId} not found");

        db.Set<ProductBarcode>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }

    public async Task SetDefaultBarcodeAsync(Guid productId, Guid barcodeId, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductBarcode>()
            .FirstOrDefaultAsync(b => b.Id == barcodeId && b.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Barcode {barcodeId} not found");

        await ClearDefaultBarcodes(productId, ct);
        entity.IsDefault = true;
        await db.SaveChangesAsync(ct);
    }

    // ── Unit Conversions ──

    public async Task<UnitConversionDto> AddUnitConversionAsync(Guid productId, CreateUnitConversionRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<Product>().FindAsync([productId], ct)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        var entity = new ProductUnitConversion
        {
            ProductId = productId,
            FromUnitId = request.FromUnitId,
            ToUnitId = request.ToUnitId,
            ConversionFactor = request.ConversionFactor
        };
        db.Set<ProductUnitConversion>().Add(entity);
        await db.SaveChangesAsync(ct);

        var fromUnit = await db.Set<ProductUnit>().FindAsync([request.FromUnitId], ct);
        var toUnit = await db.Set<ProductUnit>().FindAsync([request.ToUnitId], ct);
        return new UnitConversionDto(entity.Id, entity.FromUnitId, fromUnit!.Name, entity.ToUnitId, toUnit!.Name, entity.ConversionFactor);
    }

    public async Task RemoveUnitConversionAsync(Guid productId, Guid conversionId, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductUnitConversion>()
            .FirstOrDefaultAsync(c => c.Id == conversionId && c.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"UnitConversion {conversionId} not found");

        db.Set<ProductUnitConversion>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }

    // ── Variants ──

    public async Task<List<ProductVariantDto>> GetVariantsAsync(Guid productId, CancellationToken ct = default)
    {
        var variants = await db.Set<ProductVariant>()
            .Include(v => v.VariantValues).ThenInclude(vv => vv.Attribute)
            .Include(v => v.VariantValues).ThenInclude(vv => vv.AttributeValue)
            .Include(v => v.Barcodes)
            .Where(v => v.ParentProductId == productId)
            .OrderBy(v => v.Name)
            .ToListAsync(ct);

        return variants.Select(MapVariant).ToList();
    }

    public async Task<ProductVariantDto> CreateVariantAsync(Guid productId, CreateVariantRequest request, CancellationToken ct = default)
    {
        var product = await db.Set<Product>().FindAsync([productId], ct)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        if (product.ProductType != ProductType.Variant)
            throw new InvalidOperationException("Variants can only be added to Variant type products");

        var variant = new ProductVariant
        {
            ParentProductId = productId, SKU = request.SKU,
            Name = request.Name, IsActive = request.IsActive
        };
        db.Set<ProductVariant>().Add(variant);

        if (request.Values is not null)
        {
            foreach (var v in request.Values)
            {
                db.Set<ProductVariantValue>().Add(new ProductVariantValue
                {
                    ProductVariantId = variant.Id,
                    AttributeId = v.AttributeId,
                    AttributeValueId = v.AttributeValueId
                });
            }
        }

        await db.SaveChangesAsync(ct);

        return (await db.Set<ProductVariant>()
            .Include(v => v.VariantValues).ThenInclude(vv => vv.Attribute)
            .Include(v => v.VariantValues).ThenInclude(vv => vv.AttributeValue)
            .Include(v => v.Barcodes)
            .FirstAsync(v => v.Id == variant.Id, ct))
            .Let(MapVariant);
    }

    public async Task<ProductVariantDto> UpdateVariantAsync(Guid productId, Guid variantId, UpdateVariantRequest request, CancellationToken ct = default)
    {
        var variant = await db.Set<ProductVariant>()
            .FirstOrDefaultAsync(v => v.Id == variantId && v.ParentProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Variant {variantId} not found");

        variant.Name = request.Name;
        variant.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);

        return (await db.Set<ProductVariant>()
            .Include(v => v.VariantValues).ThenInclude(vv => vv.Attribute)
            .Include(v => v.VariantValues).ThenInclude(vv => vv.AttributeValue)
            .Include(v => v.Barcodes)
            .FirstAsync(v => v.Id == variant.Id, ct))
            .Let(MapVariant);
    }

    public async Task DeleteVariantAsync(Guid productId, Guid variantId, CancellationToken ct = default)
    {
        var variant = await db.Set<ProductVariant>()
            .FirstOrDefaultAsync(v => v.Id == variantId && v.ParentProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Variant {variantId} not found");

        db.Set<ProductVariant>().Remove(variant);
        await db.SaveChangesAsync(ct);
    }

    public async Task<ProductBarcodeDto> AddVariantBarcodeAsync(Guid productId, Guid variantId, CreateVariantBarcodeRequest request, CancellationToken ct = default)
    {
        var variant = await db.Set<ProductVariant>()
            .FirstOrDefaultAsync(v => v.Id == variantId && v.ParentProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Variant {variantId} not found");

        var exists = await db.Set<ProductVariantBarcode>().AnyAsync(b => b.Barcode == request.Barcode, ct);
        var existsProduct = await db.Set<ProductBarcode>().AnyAsync(b => b.Barcode == request.Barcode, ct);
        if (exists || existsProduct) throw new InvalidOperationException($"Barcode {request.Barcode} already exists");

        if (request.IsDefault)
        {
            var current = await db.Set<ProductVariantBarcode>()
                .Where(b => b.ProductVariantId == variantId && b.IsDefault)
                .ToListAsync(ct);
            current.ForEach(b => b.IsDefault = false);
        }

        var entity = new ProductVariantBarcode
        {
            ProductVariantId = variantId, Barcode = request.Barcode,
            UnitId = request.UnitId, IsDefault = request.IsDefault
        };
        db.Set<ProductVariantBarcode>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new ProductBarcodeDto(entity.Id, entity.Barcode, entity.UnitId, null, "Internal", entity.IsDefault, 1);
    }

    // ── Bundle ──

    public async Task<List<BundleLineDto>> GetBundleLinesAsync(Guid productId, CancellationToken ct = default)
    {
        var bundle = await db.Set<ProductBundle>()
            .Include(b => b.Lines).ThenInclude(l => l.ComponentProduct)
            .Include(b => b.Lines).ThenInclude(l => l.ComponentVariant)
            .Include(b => b.Lines).ThenInclude(l => l.Unit)
            .FirstOrDefaultAsync(b => b.BundleProductId == productId, ct);

        if (bundle is null) return [];

        return bundle.Lines.Select(l => new BundleLineDto(
            l.Id, l.ComponentProductId, l.ComponentProduct.Name,
            l.ComponentVariantId, l.ComponentVariant?.Name,
            l.UnitId, l.Unit.Symbol, l.Quantity)).ToList();
    }

    public async Task<BundleLineDto> AddBundleLineAsync(Guid productId, CreateBundleLineRequest request, CancellationToken ct = default)
    {
        var bundle = await db.Set<ProductBundle>()
            .FirstOrDefaultAsync(b => b.BundleProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Bundle for product {productId} not found");

        var component = await db.Set<Product>().FindAsync([request.ComponentProductId], ct)
            ?? throw new KeyNotFoundException($"Component product {request.ComponentProductId} not found");

        var unit = await db.Set<ProductUnit>().FindAsync([request.UnitId], ct)
            ?? throw new KeyNotFoundException($"Unit {request.UnitId} not found");

        var line = new ProductBundleLine
        {
            ProductBundleId = bundle.Id,
            ComponentProductId = request.ComponentProductId,
            ComponentVariantId = request.ComponentVariantId,
            UnitId = request.UnitId,
            Quantity = request.Quantity
        };
        db.Set<ProductBundleLine>().Add(line);
        await db.SaveChangesAsync(ct);

        var variant = request.ComponentVariantId.HasValue
            ? await db.Set<ProductVariant>().FindAsync([request.ComponentVariantId], ct)
            : null;

        return new BundleLineDto(line.Id, line.ComponentProductId, component.Name,
            line.ComponentVariantId, variant?.Name, line.UnitId, unit.Symbol, line.Quantity);
    }

    public async Task<BundleLineDto> UpdateBundleLineAsync(Guid productId, Guid lineId, UpdateBundleLineRequest request, CancellationToken ct = default)
    {
        var bundle = await db.Set<ProductBundle>()
            .FirstOrDefaultAsync(b => b.BundleProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Bundle for product {productId} not found");

        var line = await db.Set<ProductBundleLine>()
            .Include(l => l.ComponentProduct)
            .Include(l => l.ComponentVariant)
            .FirstOrDefaultAsync(l => l.Id == lineId && l.ProductBundleId == bundle.Id, ct)
            ?? throw new KeyNotFoundException($"Bundle line {lineId} not found");

        var unit = await db.Set<ProductUnit>().FindAsync([request.UnitId], ct)
            ?? throw new KeyNotFoundException($"Unit {request.UnitId} not found");

        line.UnitId = request.UnitId;
        line.Quantity = request.Quantity;
        await db.SaveChangesAsync(ct);

        return new BundleLineDto(line.Id, line.ComponentProductId, line.ComponentProduct.Name,
            line.ComponentVariantId, line.ComponentVariant?.Name, line.UnitId, unit.Symbol, line.Quantity);
    }

    public async Task RemoveBundleLineAsync(Guid productId, Guid lineId, CancellationToken ct = default)
    {
        var bundle = await db.Set<ProductBundle>()
            .FirstOrDefaultAsync(b => b.BundleProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Bundle for product {productId} not found");

        var line = await db.Set<ProductBundleLine>()
            .FirstOrDefaultAsync(l => l.Id == lineId && l.ProductBundleId == bundle.Id, ct)
            ?? throw new KeyNotFoundException($"Bundle line {lineId} not found");

        db.Set<ProductBundleLine>().Remove(line);
        await db.SaveChangesAsync(ct);
    }

    // ── Suppliers ──

    public async Task<List<ProductSupplierDto>> GetSuppliersAsync(Guid productId, CancellationToken ct = default)
    {
        return await db.Set<ProductSupplier>()
            .Include(s => s.Supplier)
            .Where(s => s.ProductId == productId)
            .Select(s => new ProductSupplierDto(s.Id, s.SupplierId, s.Supplier.Name, s.SupplierProductCode, s.LeadTimeDays, s.MinOrderQuantity, s.LastPurchasePrice, s.IsPreferred))
            .ToListAsync(ct);
    }

    public async Task<ProductSupplierDto> AddSupplierAsync(Guid productId, CreateProductSupplierRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<Product>().FindAsync([productId], ct)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        var entity = new ProductSupplier
        {
            ProductId = productId, SupplierId = request.SupplierId,
            SupplierProductCode = request.SupplierProductCode,
            LeadTimeDays = request.LeadTimeDays,
            MinOrderQuantity = request.MinOrderQuantity,
            LastPurchasePrice = request.LastPurchasePrice,
            IsPreferred = request.IsPreferred
        };
        db.Set<ProductSupplier>().Add(entity);
        await db.SaveChangesAsync(ct);
        var supplierName = await db.Set<Supplier>().Where(s => s.Id == entity.SupplierId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "";
        return new ProductSupplierDto(entity.Id, entity.SupplierId, supplierName, entity.SupplierProductCode, entity.LeadTimeDays, entity.MinOrderQuantity, entity.LastPurchasePrice, entity.IsPreferred);
    }

    public async Task<ProductSupplierDto> UpdateSupplierAsync(Guid productId, Guid supplierId, UpdateProductSupplierRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductSupplier>()
            .FirstOrDefaultAsync(s => s.Id == supplierId && s.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"ProductSupplier {supplierId} not found");

        entity.SupplierProductCode = request.SupplierProductCode;
        entity.LeadTimeDays = request.LeadTimeDays;
        entity.MinOrderQuantity = request.MinOrderQuantity;
        entity.LastPurchasePrice = request.LastPurchasePrice;
        entity.IsPreferred = request.IsPreferred;
        await db.SaveChangesAsync(ct);
        var supplierName = await db.Set<Supplier>().Where(s => s.Id == entity.SupplierId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "";
        return new ProductSupplierDto(entity.Id, entity.SupplierId, supplierName, entity.SupplierProductCode, entity.LeadTimeDays, entity.MinOrderQuantity, entity.LastPurchasePrice, entity.IsPreferred);
    }

    public async Task RemoveSupplierAsync(Guid productId, Guid supplierId, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductSupplier>()
            .FirstOrDefaultAsync(s => s.Id == supplierId && s.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"ProductSupplier {supplierId} not found");

        db.Set<ProductSupplier>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }

    // ── Tags ──

    public async Task AssignTagsAsync(Guid productId, List<Guid> tagIds, CancellationToken ct = default)
    {
        _ = await db.Set<Product>().FindAsync([productId], ct)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        var existing = await db.Set<ProductTagMapping>()
            .Where(tm => tm.ProductId == productId)
            .ToListAsync(ct);

        db.Set<ProductTagMapping>().RemoveRange(existing);

        foreach (var tagId in tagIds.Distinct())
        {
            db.Set<ProductTagMapping>().Add(new ProductTagMapping
            {
                ProductId = productId, TagId = tagId
            });
        }

        await db.SaveChangesAsync(ct);
    }

    // ── Images ──

    public async Task<ProductImageDto> AddImageAsync(Guid productId, CreateProductImageRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<Product>().FindAsync([productId], ct)
            ?? throw new KeyNotFoundException($"Product {productId} not found");

        if (request.IsDefault)
        {
            var current = await db.Set<ProductImage>()
                .Where(i => i.ProductId == productId && i.IsDefault)
                .ToListAsync(ct);
            current.ForEach(i => i.IsDefault = false);
        }

        var entity = new ProductImage
        {
            ProductId = productId,
            ProductVariantId = request.ProductVariantId,
            ImageUrl = request.ImageUrl,
            ThumbnailUrl = request.ThumbnailUrl,
            SortOrder = request.SortOrder,
            IsDefault = request.IsDefault
        };
        db.Set<ProductImage>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new ProductImageDto(entity.Id, entity.ProductVariantId, entity.ImageUrl, entity.ThumbnailUrl, entity.SortOrder, entity.IsDefault);
    }

    public async Task RemoveImageAsync(Guid productId, Guid imageId, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductImage>()
            .FirstOrDefaultAsync(i => i.Id == imageId && i.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Image {imageId} not found");

        db.Set<ProductImage>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }

    public async Task SetDefaultImageAsync(Guid productId, Guid imageId, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductImage>()
            .FirstOrDefaultAsync(i => i.Id == imageId && i.ProductId == productId, ct)
            ?? throw new KeyNotFoundException($"Image {imageId} not found");

        var current = await db.Set<ProductImage>()
            .Where(i => i.ProductId == productId && i.IsDefault)
            .ToListAsync(ct);
        current.ForEach(i => i.IsDefault = false);

        entity.IsDefault = true;
        await db.SaveChangesAsync(ct);
    }

    // ── Helpers ──

    private async Task ClearDefaultBarcodes(Guid productId, CancellationToken ct)
    {
        var defaults = await db.Set<ProductBarcode>()
            .Where(b => b.ProductId == productId && b.IsDefault)
            .ToListAsync(ct);
        defaults.ForEach(b => b.IsDefault = false);
    }

    private static decimal? ParseWeightFromBarcode(string barcode)
    {
        if (barcode.Length != 13 || !barcode.StartsWith('2'))
            return null;

        var weightStr = barcode[7..12];
        if (int.TryParse(weightStr, out var weightInt))
            return weightInt / 1000m;

        return null;
    }

    private static StockPolicyDto MapStockPolicy(ProductStockPolicy sp) =>
        new(sp.Id, sp.CostingMethod.ToString(), sp.LotTrackingRequired, sp.ExpiryTrackingRequired,
            sp.NegativeStockAllowed, sp.MinStockLevel, sp.MaxStockLevel,
            sp.ReorderPoint, sp.ReorderQuantity, sp.ShelfLifeDays,
            sp.ShelfLifeWarningDays, sp.ExpiryAction.ToString(), sp.LeadTimeDays);

    private static ProductVariantDto MapVariant(ProductVariant v) =>
        new(v.Id, v.SKU, v.Name, v.IsActive,
            v.VariantValues.Select(vv => new VariantValueDto(
                vv.AttributeId, vv.Attribute.Name,
                vv.AttributeValueId, vv.AttributeValue.Value)).ToList(),
            v.Barcodes.Select(b => new ProductBarcodeDto(
                b.Id, b.Barcode, b.UnitId, null, "Internal", b.IsDefault, 1)).ToList());
}

public static class ObjectExtensions
{
    public static TResult Let<T, TResult>(this T obj, Func<T, TResult> func) => func(obj);
}
