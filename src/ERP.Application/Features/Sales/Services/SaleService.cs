using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Sales.DTOs;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Sales.Services;

public class SaleService(
    AppDbContext db,
    ICurrentUserService currentUser,
    IInventoryService inventoryService,
    IPosLookupService posLookupService) : ISaleService
{
    public async Task<SaleDto> CreateAsync(CreateSaleRequest request, CancellationToken ct = default)
    {
        // Validate cash session is open
        var session = await db.CashSessions
            .FirstOrDefaultAsync(x => x.Id == request.CashSessionId && x.Status == CashSessionStatus.Open, ct)
            ?? throw new InvalidOperationException("Açık kasa oturumu bulunamadı.");

        var saleNumber = await GenerateSaleNumberAsync(ct);

        var sale = new Sale
        {
            SaleNumber = saleNumber,
            StoreId = request.StoreId,
            RegisterId = request.RegisterId,
            CashSessionId = request.CashSessionId,
            CustomerId = request.CustomerId,
            SaleDate = DateTime.UtcNow,
            Status = SaleStatus.Draft,
            SoldBy = currentUser.UserName ?? "system"
        };

        db.Sales.Add(sale);
        await db.SaveChangesAsync(ct);

        return MapToDto(sale);
    }

    public async Task<SaleDto> AddItemAsync(Guid saleId, AddSaleItemRequest request, CancellationToken ct = default)
    {
        var sale = await GetSaleWithItemsAsync(saleId, ct);
        if (sale.Status != SaleStatus.Draft)
            throw new InvalidOperationException("Sadece taslak satışa kalem eklenebilir.");

        SaleItem item;

        if (!string.IsNullOrEmpty(request.Barcode))
        {
            var lookup = await posLookupService.LookupByBarcodeAsync(request.Barcode, sale.StoreId, ct)
                ?? throw new InvalidOperationException($"Barkod bulunamadı: {request.Barcode}");

            item = await BuildSaleItemFromLookup(lookup, request, sale.StoreId, ct);
        }
        else if (request.ProductId.HasValue)
        {
            item = await BuildSaleItemByProductId(request.ProductId.Value, request.ProductVariantId, request, sale.StoreId, ct);
        }
        else
        {
            throw new InvalidOperationException("Barkod veya ürün ID gerekli.");
        }

        item.SaleId = saleId;
        item.DiscountAmount = request.DiscountAmount;

        // Recalculate line total
        RecalculateItem(item);

        sale.Items.Add(item);
        RecalculateSaleTotals(sale);
        await db.SaveChangesAsync(ct);

        return MapToDto(sale);
    }

    public async Task<SaleDto> UpdateItemAsync(Guid saleId, Guid itemId, UpdateSaleItemRequest request, CancellationToken ct = default)
    {
        var sale = await GetSaleWithItemsAsync(saleId, ct);
        if (sale.Status != SaleStatus.Draft)
            throw new InvalidOperationException("Sadece taslak satışta kalem güncellenebilir.");

        var item = sale.Items.FirstOrDefault(i => i.Id == itemId)
            ?? throw new InvalidOperationException("Satış kalemi bulunamadı.");

        item.Quantity = request.Quantity;
        item.DiscountAmount = request.DiscountAmount;
        RecalculateItem(item);
        RecalculateSaleTotals(sale);

        await db.SaveChangesAsync(ct);
        return MapToDto(sale);
    }

    public async Task<SaleDto> RemoveItemAsync(Guid saleId, Guid itemId, CancellationToken ct = default)
    {
        var sale = await GetSaleWithItemsAsync(saleId, ct);
        if (sale.Status != SaleStatus.Draft)
            throw new InvalidOperationException("Sadece taslak satıştan kalem silinebilir.");

        var item = sale.Items.FirstOrDefault(i => i.Id == itemId)
            ?? throw new InvalidOperationException("Satış kalemi bulunamadı.");

        db.SaleItems.Remove(item);
        sale.Items.Remove(item);
        RecalculateSaleTotals(sale);

        await db.SaveChangesAsync(ct);
        return MapToDto(sale);
    }

    public async Task<SaleDto> CompleteAsync(Guid saleId, CompleteSaleRequest request, CancellationToken ct = default)
    {
        var sale = await db.Sales
            .Include(s => s.Items).ThenInclude(i => i.BundleDetails)
            .Include(s => s.Payments)
            .Include(s => s.Store)
            .FirstOrDefaultAsync(s => s.Id == saleId, ct)
            ?? throw new InvalidOperationException("Satış bulunamadı.");

        if (sale.Status != SaleStatus.Draft)
            throw new InvalidOperationException("Sadece taslak satış tamamlanabilir.");

        if (!sale.Items.Any())
            throw new InvalidOperationException("Satışta kalem bulunmuyor.");

        // Validate payments
        var totalPayment = request.Payments.Sum(p => p.Amount);
        if (totalPayment < sale.GrandTotal)
            throw new InvalidOperationException($"Ödeme toplamı ({totalPayment:F2}) satış toplamından ({sale.GrandTotal:F2}) az olamaz.");

        // Stock checks and deduction
        await DeductStockForSaleAsync(sale, ct);

        // Create payments
        foreach (var pl in request.Payments)
        {
            var payment = new Payment
            {
                SaleId = saleId,
                PaymentMethod = pl.PaymentMethod,
                Amount = pl.Amount,
                Reference = pl.Reference,
                CardId = pl.CardId
            };
            payment.Transactions.Add(new PaymentTransaction
            {
                TransactionType = PaymentTransactionType.Payment,
                Amount = pl.Amount,
                Status = PaymentTransactionStatus.Success,
                ProcessedAt = DateTime.UtcNow
            });
            db.Payments.Add(payment);
        }

        sale.Status = SaleStatus.Completed;
        sale.CompletedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);

        // Reload with payments
        return (await GetByIdAsync(saleId, ct))!;
    }

    public async Task<SaleDto> CancelAsync(Guid saleId, CancellationToken ct = default)
    {
        var sale = await db.Sales.FirstOrDefaultAsync(s => s.Id == saleId, ct)
            ?? throw new InvalidOperationException("Satış bulunamadı.");

        if (sale.Status != SaleStatus.Draft)
            throw new InvalidOperationException("Sadece taslak satış iptal edilebilir.");

        sale.Status = SaleStatus.Cancelled;
        await db.SaveChangesAsync(ct);

        return MapToDto(sale);
    }

    public async Task<SaleDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var sale = await db.Sales
            .Include(s => s.Items).ThenInclude(i => i.BundleDetails)
            .Include(s => s.Payments)
            .Include(s => s.Store)
            .Include(s => s.Customer)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id, ct);

        return sale is null ? null : MapToDto(sale);
    }

    public async Task<PagedResult<SaleListDto>> GetPagedAsync(SaleFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Sales.AsNoTracking().AsQueryable();

        if (filter.StoreId.HasValue)
            query = query.Where(s => s.StoreId == filter.StoreId.Value);
        if (filter.Status.HasValue)
            query = query.Where(s => s.Status == filter.Status.Value);
        if (filter.DateFrom.HasValue)
            query = query.Where(s => s.SaleDate >= filter.DateFrom.Value);
        if (filter.DateTo.HasValue)
            query = query.Where(s => s.SaleDate <= filter.DateTo.Value);
        if (!string.IsNullOrEmpty(filter.Search))
            query = query.Where(s => s.SaleNumber.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(s => s.SaleDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(s => new SaleListDto(
                s.Id, s.SaleNumber, s.SaleDate, s.Status,
                s.GrandTotal, s.SoldBy, s.CompletedAt,
                s.Store.Name,
                s.Customer != null ? s.Customer.Name : null,
                s.Items.Count,
                s.Payments.Select(p => p.PaymentMethod.ToString()).FirstOrDefault()))
            .ToListAsync(ct);

        return new PagedResult<SaleListDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<ReceiptDto?> GetReceiptAsync(Guid saleId, CancellationToken ct = default)
    {
        var sale = await db.Sales
            .Include(s => s.Items)
            .Include(s => s.Payments)
            .Include(s => s.Store)
            .Include(s => s.FiscalReceipts)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == saleId, ct);

        if (sale is null) return null;

        return new ReceiptDto(
            sale.SaleNumber,
            sale.SaleDate,
            sale.Store?.Name ?? "",
            sale.SoldBy,
            sale.Items.Select(i => new ReceiptItemDto(i.ProductName, i.Quantity, i.UnitPrice, i.LineTotal)).ToList(),
            sale.SubTotal,
            sale.TaxTotal,
            sale.DiscountTotal,
            sale.GrandTotal,
            sale.Payments.Select(p => new ReceiptPaymentDto(p.PaymentMethod.ToString(), p.Amount)).ToList(),
            sale.FiscalReceipts.FirstOrDefault(f => f.Status == FiscalReceiptStatus.Success)?.FiscalReceiptNumber);
    }

    // ── Private helpers ──

    private async Task<Sale> GetSaleWithItemsAsync(Guid saleId, CancellationToken ct)
    {
        return await db.Sales
            .Include(s => s.Items).ThenInclude(i => i.BundleDetails)
            .FirstOrDefaultAsync(s => s.Id == saleId, ct)
            ?? throw new InvalidOperationException("Satış bulunamadı.");
    }

    private async Task<SaleItem> BuildSaleItemFromLookup(ProductLookupResult lookup, AddSaleItemRequest request, Guid storeId, CancellationToken ct)
    {
        var product = await db.Products
            .Include(p => p.TaxProfile)
            .Include(p => p.StockPolicy)
            .FirstAsync(p => p.Id == lookup.ProductId, ct);

        if (!product.IsActive)
            throw new InvalidOperationException($"Ürün pasif: {product.Name}");

        var quantity = lookup.IsWeighted && lookup.ParsedWeight.HasValue
            ? lookup.ParsedWeight.Value
            : request.Weight ?? request.Quantity;

        // Get cost from inventory balance
        var cost = await GetProductCostAsync(product.Id, lookup.ProductVariantId, storeId, ct);

        var item = new SaleItem
        {
            ProductId = product.Id,
            ProductVariantId = lookup.ProductVariantId,
            ProductName = product.Name,
            VariantName = lookup.VariantName,
            Barcode = lookup.Barcode,
            ProductType = product.ProductType,
            Quantity = quantity,
            UnitPrice = lookup.UnitPrice,
            UnitCost = cost,
            TaxRate = product.TaxProfile?.TaxRate ?? 0,
            IsWeighted = lookup.IsWeighted,
            Weight = lookup.IsWeighted ? quantity : null
        };

        // Handle bundle components
        if (product.ProductType == ProductType.Bundle)
        {
            await AddBundleDetailsAsync(item, product.Id, storeId, ct);
        }

        // Handle lot tracking (FIFO)
        if (product.StockPolicy?.LotTrackingRequired == true)
        {
            await AssignLotFifoAsync(item, storeId, product.StockPolicy, ct);
        }

        return item;
    }

    private async Task<SaleItem> BuildSaleItemByProductId(Guid productId, Guid? variantId, AddSaleItemRequest request, Guid storeId, CancellationToken ct)
    {
        var product = await db.Products
            .Include(p => p.TaxProfile)
            .Include(p => p.StockPolicy)
            .FirstOrDefaultAsync(p => p.Id == productId, ct)
            ?? throw new InvalidOperationException("Ürün bulunamadı.");

        if (!product.IsActive)
            throw new InvalidOperationException($"Ürün pasif: {product.Name}");

        string? variantName = null;
        if (variantId.HasValue)
        {
            var variant = await db.ProductVariants.FirstOrDefaultAsync(v => v.Id == variantId, ct);
            variantName = variant?.Name;
        }

        var quantity = request.Weight ?? request.Quantity;
        var cost = await GetProductCostAsync(productId, variantId, storeId, ct);
        var unitPrice = await GetProductPriceAsync(productId, ct);

        var item = new SaleItem
        {
            ProductId = productId,
            ProductVariantId = variantId,
            ProductName = product.Name,
            VariantName = variantName,
            ProductType = product.ProductType,
            Quantity = quantity,
            UnitPrice = unitPrice,
            UnitCost = cost,
            TaxRate = product.TaxProfile?.TaxRate ?? 0,
            IsWeighted = product.ProductType == ProductType.Weighted,
            Weight = product.ProductType == ProductType.Weighted ? quantity : null
        };

        if (product.ProductType == ProductType.Bundle)
            await AddBundleDetailsAsync(item, productId, storeId, ct);

        if (product.StockPolicy?.LotTrackingRequired == true)
            await AssignLotFifoAsync(item, storeId, product.StockPolicy, ct);

        return item;
    }

    private async Task AddBundleDetailsAsync(SaleItem item, Guid productId, Guid storeId, CancellationToken ct)
    {
        var bundle = await db.ProductBundles
            .Include(b => b.Lines).ThenInclude(l => l.ComponentProduct)
            .FirstOrDefaultAsync(b => b.BundleProductId == productId && b.IsActive, ct);

        if (bundle == null) return;

        foreach (var line in bundle.Lines)
        {
            var componentCost = await GetProductCostAsync(line.ComponentProductId, line.ComponentVariantId, storeId, ct);

            item.BundleDetails.Add(new SaleItemBundleDetail
            {
                ComponentProductId = line.ComponentProductId,
                ComponentVariantId = line.ComponentVariantId,
                ComponentQuantity = line.Quantity * item.Quantity,
                ComponentUnitCost = componentCost
            });
        }

        // Cost = sum of component costs
        item.UnitCost = item.BundleDetails.Sum(bd => bd.ComponentQuantity * bd.ComponentUnitCost) / (item.Quantity == 0 ? 1 : item.Quantity);
    }

    private async Task AssignLotFifoAsync(SaleItem item, Guid storeId,
        Domain.Catalog.Entities.ProductStockPolicy stockPolicy, CancellationToken ct)
    {
        // Get lots ordered by expiry date (FIFO - earliest first)
        var lot = await db.InventoryLots
            .Where(l => l.ProductId == item.ProductId && l.Status == Domain.Inventory.Enums.LotStatus.Active)
            .OrderBy(l => l.ExpiryDate)
            .FirstOrDefaultAsync(ct);

        if (lot == null) return;

        // SKT control
        if (lot.ExpiryDate.HasValue && lot.ExpiryDate.Value < DateTime.UtcNow)
        {
            if (stockPolicy.ExpiryAction == ExpiryAction.Block)
                throw new InvalidOperationException($"Ürün '{item.ProductName}' son kullanma tarihi geçmiş (lot: {lot.LotNumber}). Satış engellendi.");
            // Warn case: continue, but caller should be notified
        }

        item.LotId = lot.Id;
    }

    private async Task<decimal> GetProductCostAsync(Guid productId, Guid? variantId, Guid storeId, CancellationToken ct)
    {
        var balance = await db.InventoryBalances
            .Where(ib => ib.ProductId == productId
                         && ib.ProductVariantId == variantId
                         && ib.LocationId == storeId)
            .FirstOrDefaultAsync(ct);

        return balance?.AverageCost ?? 0;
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

    private async Task DeductStockForSaleAsync(Sale sale, CancellationToken ct)
    {
        var lines = new List<CreateMovementLineRequest>();

        foreach (var item in sale.Items)
        {
            if (item.ProductType == ProductType.Bundle)
            {
                // Deduct component stock
                foreach (var bd in item.BundleDetails)
                {
                    // Check availability
                    var available = await inventoryService.GetAvailableQuantityAsync(
                        bd.ComponentProductId, bd.ComponentVariantId, sale.StoreId, ct);
                    if (available < bd.ComponentQuantity)
                        throw new InvalidOperationException($"Bundle bileşen stoğu yetersiz (ProductId: {bd.ComponentProductId}).");

                    lines.Add(new CreateMovementLineRequest
                    {
                        ProductId = bd.ComponentProductId,
                        ProductVariantId = bd.ComponentVariantId,
                        Quantity = -bd.ComponentQuantity, // negative = out
                        UnitCost = bd.ComponentUnitCost
                    });
                }
            }
            else
            {
                // Check availability
                var available = await inventoryService.GetAvailableQuantityAsync(
                    item.ProductId, item.ProductVariantId, sale.StoreId, ct);
                if (available < item.Quantity)
                    throw new InvalidOperationException($"Stok yetersiz: {item.ProductName} (mevcut: {available}, istenen: {item.Quantity}).");

                lines.Add(new CreateMovementLineRequest
                {
                    ProductId = item.ProductId,
                    ProductVariantId = item.ProductVariantId,
                    LotId = item.LotId,
                    Quantity = -item.Quantity, // negative = out
                    UnitCost = item.UnitCost
                });
            }
        }

        await inventoryService.CreateMovementAsync(new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.SaleComplete,
            DocumentId = sale.Id,
            DocumentNumber = sale.SaleNumber,
            MovementDate = DateTime.UtcNow,
            LocationType = LocationType.Store,
            LocationId = sale.StoreId,
            Notes = $"Satış stok düşümü: {sale.SaleNumber}",
            Lines = lines
        }, ct);
    }

    private static void RecalculateItem(SaleItem item)
    {
        var gross = item.Quantity * item.UnitPrice;
        var afterDiscount = gross - item.DiscountAmount;
        item.TaxAmount = afterDiscount * item.TaxRate / 100m;
        item.LineTotal = afterDiscount + item.TaxAmount;
        item.LineCost = item.Quantity * item.UnitCost;
    }

    private static void RecalculateSaleTotals(Sale sale)
    {
        sale.SubTotal = sale.Items.Sum(i => i.Quantity * i.UnitPrice);
        sale.DiscountTotal = sale.Items.Sum(i => i.DiscountAmount);
        sale.TaxTotal = sale.Items.Sum(i => i.TaxAmount);
        sale.GrandTotal = sale.Items.Sum(i => i.LineTotal);
        sale.CostTotal = sale.Items.Sum(i => i.LineCost);
    }

    private async Task<string> GenerateSaleNumberAsync(CancellationToken ct)
    {
        var today = DateTime.UtcNow.ToString("yyyyMMdd");
        var prefix = $"SL-{today}-";

        var lastNumber = await db.Sales
            .Where(s => s.SaleNumber.StartsWith(prefix))
            .OrderByDescending(s => s.SaleNumber)
            .Select(s => s.SaleNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null)
        {
            var parts = lastNumber.Split('-');
            if (parts.Length == 3 && int.TryParse(parts[2], out var lastSeq))
                seq = lastSeq + 1;
        }

        return $"{prefix}{seq:D4}";
    }

    private static SaleDto MapToDto(Sale s) => new(
        s.Id, s.SaleNumber, s.StoreId, s.RegisterId, s.CashSessionId,
        s.CustomerId, s.SaleDate, s.Status,
        s.SubTotal, s.TaxTotal, s.DiscountTotal, s.GrandTotal, s.CostTotal,
        s.SoldBy, s.CompletedAt,
        s.Store?.Name, s.Customer?.Name,
        s.Items?.Select(MapItemToDto).ToList(),
        s.Payments?.Select(MapPaymentToDto).ToList());

    private static SaleItemDto MapItemToDto(SaleItem i) => new(
        i.Id, i.ProductId, i.ProductVariantId, i.ProductName, i.VariantName,
        i.Barcode, i.ProductType, i.Quantity, i.UnitPrice, i.UnitCost,
        i.DiscountAmount, i.TaxRate, i.TaxAmount, i.LineTotal, i.LineCost,
        i.LotId, i.IsWeighted, i.Weight,
        i.BundleDetails?.Select(bd => new SaleItemBundleDetailDto(
            bd.Id, bd.ComponentProductId, bd.ComponentVariantId,
            bd.ComponentQuantity, bd.ComponentUnitCost)).ToList());

    private static PaymentDto MapPaymentToDto(Payment p) => new(
        p.Id, p.PaymentMethod, p.Amount, p.Reference, p.CardId);
}
