using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Domain.Entities;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Procurement.Services;

public class PurchaseOrderService(DbContext db, ILogger<PurchaseOrderService> logger) : IPurchaseOrderService
{
    public async Task<PagedResult<PurchaseOrderDto>> GetPagedAsync(PurchaseOrderFilterRequest filter, CancellationToken ct)
    {
        var query = db.Set<PurchaseOrder>().AsNoTracking()
            .Include(x => x.Supplier)
            .Include(x => x.Warehouse)
            .Where(x => !x.IsDeleted);

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.PriceSource.HasValue)
            query = query.Where(x => x.PriceSource == filter.PriceSource.Value);
        if (filter.SupplierId.HasValue)
            query = query.Where(x => x.SupplierId == filter.SupplierId.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.OrderNumber.Contains(filter.Search) || x.Supplier.Name.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new PurchaseOrderDto(
                x.Id, x.OrderNumber, x.SupplierId, x.Supplier.Name,
                x.WarehouseId, x.Warehouse.Name, x.Status, x.OrderDate,
                x.ExpectedDeliveryDate, x.Notes, x.TotalAmount, x.PriceSource,
                x.QuotationResponseId, x.PurchaseContractId, null,
                x.PurchaseRequestId, x.ApprovedBy, x.ApprovedAt, x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<PurchaseOrderDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = filter.PageNumber, PageSize = filter.PageSize
        };
    }

    public async Task<PurchaseOrderDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var po = await db.Set<PurchaseOrder>().AsNoTracking()
            .Include(x => x.Supplier)
            .Include(x => x.Warehouse)
            .Include(x => x.Lines).ThenInclude(l => l.Product)
            .Include(x => x.Lines).ThenInclude(l => l.Unit)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        if (po is null) return null;

        string? priceSourceRef = po.PriceSource switch
        {
            PriceSource.Quotation when po.QuotationResponseId.HasValue => $"Quotation: {po.QuotationResponseId}",
            PriceSource.Contract when po.PurchaseContractId.HasValue =>
                (await db.Set<PurchaseContract>().AsNoTracking()
                    .Where(c => c.Id == po.PurchaseContractId)
                    .Select(c => c.ContractNumber)
                    .FirstOrDefaultAsync(ct)) ?? po.PurchaseContractId.ToString(),
            _ => null
        };

        return MapToDto(po, priceSourceRef);
    }

    public async Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderRequest request, CancellationToken ct)
    {
        var number = await GenerateNumberAsync(ct);

        var po = new PurchaseOrder
        {
            OrderNumber = number,
            SupplierId = request.SupplierId,
            WarehouseId = request.WarehouseId,
            OrderDate = DateTime.UtcNow,
            ExpectedDeliveryDate = request.ExpectedDeliveryDate,
            Notes = request.Notes,
            PriceSource = request.PriceSource,
            QuotationResponseId = request.QuotationResponseId,
            PurchaseContractId = request.PurchaseContractId,
            PurchaseRequestId = request.PurchaseRequestId
        };

        decimal totalAmount = 0;
        foreach (var line in request.Lines)
        {
            var lineTotal = line.OrderedQuantity * line.UnitPrice;
            totalAmount += lineTotal;

            po.Lines.Add(new PurchaseOrderLine
            {
                PurchaseOrderId = po.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                OrderedQuantity = line.OrderedQuantity,
                UnitPrice = line.UnitPrice,
                LineTotal = lineTotal,
                QuotationResponseLineId = line.QuotationResponseLineId,
                PurchaseContractLineId = line.PurchaseContractLineId
            });
        }

        po.TotalAmount = totalAmount;
        db.Set<PurchaseOrder>().Add(po);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("PO {Number} created (PriceSource: {Source})", po.OrderNumber, po.PriceSource);

        po.Supplier = await db.Set<Supplier>().FindAsync([po.SupplierId], ct) ?? new Supplier();
        po.Warehouse = await db.Set<Warehouse>().FindAsync([po.WarehouseId], ct) ?? new Warehouse();
        return MapToDto(po);
    }

    public async Task<PurchaseOrderDto> UpdateAsync(Guid id, UpdatePurchaseOrderRequest request, CancellationToken ct)
    {
        var po = await db.Set<PurchaseOrder>()
            .Include(x => x.Supplier)
            .Include(x => x.Warehouse)
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase order {id} not found");

        if (po.Status != PurchaseOrderStatus.Draft)
            throw new InvalidOperationException("Only Draft purchase orders can be updated");

        po.SupplierId = request.SupplierId;
        po.WarehouseId = request.WarehouseId;
        po.ExpectedDeliveryDate = request.ExpectedDeliveryDate;
        po.Notes = request.Notes;

        db.Set<PurchaseOrderLine>().RemoveRange(po.Lines);
        po.Lines.Clear();

        decimal totalAmount = 0;
        foreach (var line in request.Lines)
        {
            var lineTotal = line.OrderedQuantity * line.UnitPrice;
            totalAmount += lineTotal;

            po.Lines.Add(new PurchaseOrderLine
            {
                PurchaseOrderId = po.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                OrderedQuantity = line.OrderedQuantity,
                UnitPrice = line.UnitPrice,
                LineTotal = lineTotal,
                QuotationResponseLineId = line.QuotationResponseLineId,
                PurchaseContractLineId = line.PurchaseContractLineId
            });
        }
        po.TotalAmount = totalAmount;

        await db.SaveChangesAsync(ct);

        po.Supplier = await db.Set<Supplier>().FindAsync([po.SupplierId], ct) ?? po.Supplier;
        po.Warehouse = await db.Set<Warehouse>().FindAsync([po.WarehouseId], ct) ?? po.Warehouse;
        return MapToDto(po);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct)
    {
        var po = await db.Set<PurchaseOrder>()
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase order {id} not found");

        if (po.Status != PurchaseOrderStatus.Draft)
            throw new InvalidOperationException("Only Draft purchase orders can be deleted");

        po.IsDeleted = true;
        po.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task ApproveAsync(Guid id, CancellationToken ct)
    {
        var po = await db.Set<PurchaseOrder>()
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase order {id} not found");

        if (po.Status != PurchaseOrderStatus.Draft)
            throw new InvalidOperationException("Only Draft purchase orders can be approved");

        po.Status = PurchaseOrderStatus.Approved;
        po.ApprovedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task CancelAsync(Guid id, CancelPurchaseOrderRequest request, CancellationToken ct)
    {
        var po = await db.Set<PurchaseOrder>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase order {id} not found");

        if (po.Status != PurchaseOrderStatus.Draft && po.Status != PurchaseOrderStatus.Approved)
            throw new InvalidOperationException("Only Draft or Approved purchase orders can be cancelled");

        if (po.Status == PurchaseOrderStatus.Approved && po.Lines.Any(l => l.ReceivedQuantity > 0))
            throw new InvalidOperationException("Cannot cancel PO with received goods");

        po.Status = PurchaseOrderStatus.Cancelled;
        po.CancelledAt = DateTime.UtcNow;
        po.CancelReason = request.CancelReason;
        await db.SaveChangesAsync(ct);
    }

    public async Task<List<PurchaseOrderLookupDto>> LookupAsync(string? search, CancellationToken ct)
    {
        var query = db.Set<PurchaseOrder>().AsNoTracking()
            .Include(x => x.Supplier)
            .Where(x => !x.IsDeleted);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(x => x.OrderNumber.Contains(search) || x.Supplier.Name.Contains(search));

        return await query
            .OrderByDescending(x => x.CreatedAt)
            .Take(20)
            .Select(x => new PurchaseOrderLookupDto(x.Id, x.OrderNumber, x.Supplier.Name, x.Status))
            .ToListAsync(ct);
    }

    private async Task<string> GenerateNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"PO-{year}";
        var lastNumber = await db.Set<PurchaseOrder>()
            .Where(x => x.OrderNumber.StartsWith(pattern))
            .OrderByDescending(x => x.OrderNumber)
            .Select(x => x.OrderNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber[pattern.Length..], out var last))
            seq = last + 1;
        return $"{pattern}{seq:D4}";
    }

    private static PurchaseOrderDto MapToDto(PurchaseOrder po, string? priceSourceRef = null)
    {
        var lines = po.Lines.Select(l => new PurchaseOrderLineDto(
            l.Id, l.ProductId, l.Product?.Name, l.ProductVariantId, l.UnitId, l.Unit?.Name,
            l.OrderedQuantity, l.UnitPrice, l.ReceivedQuantity, l.LineTotal,
            l.QuotationResponseLineId, l.PurchaseContractLineId)).ToList();

        return new PurchaseOrderDto(
            po.Id, po.OrderNumber, po.SupplierId, po.Supplier?.Name,
            po.WarehouseId, po.Warehouse?.Name, po.Status, po.OrderDate,
            po.ExpectedDeliveryDate, po.Notes, po.TotalAmount, po.PriceSource,
            po.QuotationResponseId, po.PurchaseContractId, priceSourceRef,
            po.PurchaseRequestId, po.ApprovedBy, po.ApprovedAt, po.CreatedAt, lines);
    }
}
