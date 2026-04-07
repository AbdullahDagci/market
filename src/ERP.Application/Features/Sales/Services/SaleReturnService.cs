using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Sales.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Sales.Services;

public class SaleReturnService(
    AppDbContext db,
    ICurrentUserService currentUser,
    IInventoryService inventoryService) : ISaleReturnService
{
    public async Task<SaleReturnDto> CreateAsync(CreateSaleReturnRequest request, CancellationToken ct = default)
    {
        var sale = await db.Sales
            .Include(s => s.Items)
            .Include(s => s.Returns).ThenInclude(r => r.Items)
            .FirstOrDefaultAsync(s => s.Id == request.OriginalSaleId, ct)
            ?? throw new InvalidOperationException("Orijinal satış bulunamadı.");

        if (sale.Status != SaleStatus.Completed && sale.Status != SaleStatus.PartiallyReturned)
            throw new InvalidOperationException("Sadece tamamlanmış satışa iade yapılabilir.");

        // Validate session
        var session = await db.CashSessions
            .FirstOrDefaultAsync(s => s.Id == request.CashSessionId && s.Status == CashSessionStatus.Open, ct)
            ?? throw new InvalidOperationException("Açık kasa oturumu bulunamadı.");

        var returnNumber = await GenerateReturnNumberAsync(ct);

        var saleReturn = new SaleReturn
        {
            ReturnNumber = returnNumber,
            OriginalSaleId = request.OriginalSaleId,
            StoreId = request.StoreId,
            RegisterId = request.RegisterId,
            CashSessionId = request.CashSessionId,
            ReturnDate = DateTime.UtcNow,
            ReturnReason = request.ReturnReason,
            ReturnedBy = currentUser.UserName ?? "system",
            Status = SaleReturnStatus.Draft
        };

        foreach (var line in request.Items)
        {
            var originalItem = sale.Items.FirstOrDefault(i => i.Id == line.OriginalSaleItemId)
                ?? throw new InvalidOperationException($"Orijinal satış kalemi bulunamadı: {line.OriginalSaleItemId}");

            // Check already returned quantity
            var alreadyReturned = sale.Returns
                .Where(r => r.Status == SaleReturnStatus.Completed)
                .SelectMany(r => r.Items)
                .Where(ri => ri.OriginalSaleItemId == line.OriginalSaleItemId)
                .Sum(ri => ri.Quantity);

            if (line.Quantity + alreadyReturned > originalItem.Quantity)
                throw new InvalidOperationException(
                    $"İade miktarı ({line.Quantity + alreadyReturned}) orijinal miktarı ({originalItem.Quantity}) aşamaz. " +
                    $"Ürün: {originalItem.ProductName}");

            saleReturn.Items.Add(new SaleReturnItem
            {
                OriginalSaleItemId = line.OriginalSaleItemId,
                ProductId = originalItem.ProductId,
                ProductVariantId = originalItem.ProductVariantId,
                Quantity = line.Quantity,
                UnitPrice = originalItem.UnitPrice,
                LineTotal = line.Quantity * originalItem.UnitPrice,
                LotId = originalItem.LotId
            });
        }

        // Calculate totals
        saleReturn.SubTotal = saleReturn.Items.Sum(i => i.LineTotal);
        saleReturn.GrandTotal = saleReturn.SubTotal;
        // Simplified: discount/tax proportional
        saleReturn.DiscountTotal = 0;
        saleReturn.TaxTotal = 0;

        db.SaleReturns.Add(saleReturn);
        await db.SaveChangesAsync(ct);

        return MapToDto(saleReturn, sale.SaleNumber);
    }

    public async Task<SaleReturnDto> CompleteAsync(Guid id, CancellationToken ct = default)
    {
        var saleReturn = await db.SaleReturns
            .Include(r => r.Items)
            .Include(r => r.OriginalSale).ThenInclude(s => s.Items).ThenInclude(i => i.BundleDetails)
            .Include(r => r.OriginalSale).ThenInclude(s => s.Returns).ThenInclude(r => r.Items)
            .FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new InvalidOperationException("İade bulunamadı.");

        if (saleReturn.Status != SaleReturnStatus.Draft)
            throw new InvalidOperationException("Sadece taslak iade tamamlanabilir.");

        // Create reverse stock movement
        var lines = new List<CreateMovementLineRequest>();
        foreach (var item in saleReturn.Items)
        {
            var originalItem = saleReturn.OriginalSale.Items.First(i => i.Id == item.OriginalSaleItemId);

            if (originalItem.ProductType == Domain.Catalog.Enums.ProductType.Bundle)
            {
                // Return bundle components
                foreach (var bd in originalItem.BundleDetails)
                {
                    var ratio = item.Quantity / originalItem.Quantity;
                    lines.Add(new CreateMovementLineRequest
                    {
                        ProductId = bd.ComponentProductId,
                        ProductVariantId = bd.ComponentVariantId,
                        Quantity = bd.ComponentQuantity * ratio,
                        UnitCost = bd.ComponentUnitCost
                    });
                }
            }
            else
            {
                lines.Add(new CreateMovementLineRequest
                {
                    ProductId = item.ProductId,
                    ProductVariantId = item.ProductVariantId,
                    LotId = item.LotId,
                    Quantity = item.Quantity, // positive = in
                    UnitCost = originalItem.UnitCost
                });
            }
        }

        await inventoryService.CreateMovementAsync(new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.SaleReturn,
            DocumentId = saleReturn.Id,
            DocumentNumber = saleReturn.ReturnNumber,
            MovementDate = DateTime.UtcNow,
            LocationType = LocationType.Store,
            LocationId = saleReturn.StoreId,
            Notes = $"Satış iadesi stok girişi: {saleReturn.ReturnNumber}",
            Lines = lines
        }, ct);

        saleReturn.Status = SaleReturnStatus.Completed;

        // Update original sale status
        var sale = saleReturn.OriginalSale;
        var allReturns = sale.Returns
            .Where(r => r.Status == SaleReturnStatus.Completed || r.Id == saleReturn.Id)
            .SelectMany(r => r.Items)
            .GroupBy(ri => ri.OriginalSaleItemId)
            .ToDictionary(g => g.Key, g => g.Sum(ri => ri.Quantity));

        var fullyReturned = sale.Items.All(si => allReturns.TryGetValue(si.Id, out var qty) && qty >= si.Quantity);
        sale.Status = fullyReturned ? SaleStatus.FullyReturned : SaleStatus.PartiallyReturned;

        await db.SaveChangesAsync(ct);
        return MapToDto(saleReturn, sale.SaleNumber);
    }

    public async Task<SaleReturnDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var saleReturn = await db.SaleReturns
            .Include(r => r.Items)
            .Include(r => r.OriginalSale)
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id, ct);

        return saleReturn is null ? null : MapToDto(saleReturn, saleReturn.OriginalSale?.SaleNumber);
    }

    private async Task<string> GenerateReturnNumberAsync(CancellationToken ct)
    {
        var today = DateTime.UtcNow.ToString("yyyyMMdd");
        var prefix = $"RT-{today}-";

        var lastNumber = await db.SaleReturns
            .Where(r => r.ReturnNumber.StartsWith(prefix))
            .OrderByDescending(r => r.ReturnNumber)
            .Select(r => r.ReturnNumber)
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

    private static SaleReturnDto MapToDto(SaleReturn r, string? saleNumber) => new(
        r.Id, r.ReturnNumber, r.OriginalSaleId, saleNumber,
        r.StoreId, r.ReturnDate, r.ReturnReason,
        r.SubTotal, r.DiscountTotal, r.TaxTotal, r.GrandTotal,
        r.ReturnedBy, r.Status,
        r.Items?.Select(i => new SaleReturnItemDto(
            i.Id, i.OriginalSaleItemId, i.ProductId, i.ProductVariantId,
            i.Quantity, i.UnitPrice, i.LineTotal)).ToList());
}
