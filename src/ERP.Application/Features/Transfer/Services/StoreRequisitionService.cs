using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Transfer.Enums;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Transfer.Services;

public class StoreRequisitionService(
    DbContext db,
    ICurrentUserService currentUser,
    ILogger<StoreRequisitionService> logger) : IStoreRequisitionService
{
    public async Task<PagedResult<StoreRequisitionDto>> GetPagedAsync(RequisitionFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<StoreRequisition>().AsNoTracking().AsQueryable();

        if (filter.StoreId.HasValue)
            query = query.Where(x => x.RequestingStoreId == filter.StoreId.Value);
        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.Priority.HasValue)
            query = query.Where(x => x.Priority == filter.Priority.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.RequisitionNumber.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        query = filter.SortBy?.ToLowerInvariant() switch
        {
            "requisitionnumber" => filter.SortDescending ? query.OrderByDescending(x => x.RequisitionNumber) : query.OrderBy(x => x.RequisitionNumber),
            "requestdate" => filter.SortDescending ? query.OrderByDescending(x => x.RequestDate) : query.OrderBy(x => x.RequestDate),
            "priority" => filter.SortDescending ? query.OrderByDescending(x => x.Priority) : query.OrderBy(x => x.Priority),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };

        var items = await query
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new StoreRequisitionDto(
                x.Id, x.RequisitionNumber, x.RequestingStoreId,
                db.Set<Domain.Entities.Store>().Where(s => s.Id == x.RequestingStoreId).Select(s => s.Name).FirstOrDefault(),
                x.RequestedBy, x.RequestDate, x.Status, x.Priority,
                x.Notes, x.ApprovedBy, x.ApprovedAt, x.RejectionReason, x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<StoreRequisitionDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<StoreRequisitionDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StoreRequisition>()
            .AsNoTracking()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var storeName = await db.Set<Domain.Entities.Store>().Where(s => s.Id == entity.RequestingStoreId).Select(s => s.Name).FirstOrDefaultAsync(ct);

        var lines = entity.Lines.Select(l => new StoreRequisitionLineDto(
            l.Id, l.ProductId,
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Code).FirstOrDefault(),
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Name).FirstOrDefault(),
            l.ProductVariantId, l.UnitId,
            db.Set<Domain.Catalog.Entities.ProductUnit>().Where(u => u.Id == l.UnitId).Select(u => u.Name).FirstOrDefault(),
            l.RequestedQuantity, l.ApprovedQuantity, l.FulfilledQuantity, l.Notes)).ToList();

        return new StoreRequisitionDto(
            entity.Id, entity.RequisitionNumber, entity.RequestingStoreId, storeName,
            entity.RequestedBy, entity.RequestDate, entity.Status, entity.Priority,
            entity.Notes, entity.ApprovedBy, entity.ApprovedAt, entity.RejectionReason,
            entity.CreatedAt, lines);
    }

    public async Task<StoreRequisitionDto> CreateAsync(CreateStoreRequisitionRequest request, CancellationToken ct = default)
    {
        var number = await GenerateNumberAsync("SRQ", ct);

        var entity = new StoreRequisition
        {
            RequisitionNumber = number,
            RequestingStoreId = request.RequestingStoreId,
            RequestedBy = currentUser.UserName ?? "system",
            RequestDate = DateTime.UtcNow,
            Priority = request.Priority,
            Notes = request.Notes,
            Status = RequisitionStatus.Draft
        };

        foreach (var line in request.Lines)
        {
            entity.Lines.Add(new StoreRequisitionLine
            {
                StoreRequisitionId = entity.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.RequestedQuantity,
                Notes = line.Notes
            });
        }

        db.Set<StoreRequisition>().Add(entity);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("StoreRequisition {Number} created", number);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task<StoreRequisitionDto> UpdateAsync(Guid id, UpdateStoreRequisitionRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<StoreRequisition>().Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Requisition not found");

        if (entity.Status != RequisitionStatus.Draft)
            throw new InvalidOperationException("Only Draft requisitions can be updated");

        entity.Priority = request.Priority;
        entity.Notes = request.Notes;

        db.Set<StoreRequisitionLine>().RemoveRange(entity.Lines);
        entity.Lines.Clear();

        foreach (var line in request.Lines)
        {
            entity.Lines.Add(new StoreRequisitionLine
            {
                StoreRequisitionId = entity.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.RequestedQuantity,
                Notes = line.Notes
            });
        }

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task SubmitAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StoreRequisition>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Requisition not found");

        if (entity.Status != RequisitionStatus.Draft)
            throw new InvalidOperationException("Only Draft requisitions can be submitted");

        entity.Status = RequisitionStatus.Submitted;
        await db.SaveChangesAsync(ct);
    }

    public async Task ApproveAsync(Guid id, ApproveRequisitionRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<StoreRequisition>().Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Requisition not found");

        if (entity.Status != RequisitionStatus.Submitted)
            throw new InvalidOperationException("Only Submitted requisitions can be approved");

        foreach (var approvalLine in request.Lines)
        {
            var line = entity.Lines.FirstOrDefault(l => l.Id == approvalLine.LineId)
                ?? throw new InvalidOperationException($"Line {approvalLine.LineId} not found");

            if (approvalLine.ApprovedQuantity > line.RequestedQuantity)
                throw new InvalidOperationException("Approved quantity cannot exceed requested quantity");

            line.ApprovedQuantity = approvalLine.ApprovedQuantity;
        }

        entity.Status = RequisitionStatus.Approved;
        entity.ApprovedBy = currentUser.UserName ?? "system";
        entity.ApprovedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task RejectAsync(Guid id, RejectRequisitionRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<StoreRequisition>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Requisition not found");

        if (entity.Status != RequisitionStatus.Submitted)
            throw new InvalidOperationException("Only Submitted requisitions can be rejected");

        entity.Status = RequisitionStatus.Rejected;
        entity.RejectionReason = request.Reason;
        await db.SaveChangesAsync(ct);
    }

    public async Task CancelAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StoreRequisition>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Requisition not found");

        if (entity.Status is not (RequisitionStatus.Draft or RequisitionStatus.Approved))
            throw new InvalidOperationException("Only Draft or Approved requisitions can be cancelled");

        entity.Status = RequisitionStatus.Cancelled;
        await db.SaveChangesAsync(ct);
    }

    public async Task<TransferOrderDto> CreateTransferFromRequisitionAsync(Guid requisitionId, CancellationToken ct = default)
    {
        var requisition = await db.Set<StoreRequisition>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == requisitionId, ct)
            ?? throw new InvalidOperationException("Requisition not found");

        if (requisition.Status != RequisitionStatus.Approved)
            throw new InvalidOperationException("Only Approved requisitions can create transfer orders");

        // Determine source: for now, first warehouse
        var warehouse = await db.Set<Domain.Entities.Warehouse>().FirstOrDefaultAsync(ct)
            ?? throw new InvalidOperationException("No warehouse found");

        var orderNumber = await GenerateNumberAsync("TR", ct);

        var order = new TransferOrder
        {
            OrderNumber = orderNumber,
            TransferType = TransferType.WarehouseToStore,
            SourceLocationType = LocationType.Warehouse,
            SourceLocationId = warehouse.Id,
            DestLocationType = LocationType.Store,
            DestLocationId = requisition.RequestingStoreId,
            StoreRequisitionId = requisition.Id,
            RequestedBy = currentUser.UserName ?? "system",
            RequestDate = DateTime.UtcNow,
            Status = TransferOrderStatus.Draft
        };

        foreach (var line in requisition.Lines.Where(l => l.ApprovedQuantity > 0))
        {
            order.Lines.Add(new TransferOrderLine
            {
                TransferOrderId = order.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.ApprovedQuantity,
                StoreRequisitionLineId = line.Id
            });
        }

        requisition.Status = RequisitionStatus.Processing;

        db.Set<TransferOrder>().Add(order);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferOrder {Number} created from requisition {ReqNumber}", orderNumber, requisition.RequisitionNumber);

        // Return a basic DTO
        return new TransferOrderDto(
            order.Id, order.OrderNumber, order.TransferType,
            order.SourceLocationType, order.SourceLocationId, warehouse.Name,
            order.DestLocationType, order.DestLocationId, null,
            order.Status, order.StoreRequisitionId, requisition.RequisitionNumber,
            order.RequestedBy, order.RequestDate, order.Notes, null, null, order.CreatedAt, null);
    }

    private async Task<string> GenerateNumberAsync(string prefix, CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"{prefix}-{year}%";
        var lastNumber = await db.Set<StoreRequisition>()
            .Where(x => EF.Functions.Like(x.RequisitionNumber, pattern))
            .OrderByDescending(x => x.RequisitionNumber)
            .Select(x => x.RequisitionNumber)
            .FirstOrDefaultAsync(ct);

        if (prefix == "TR")
        {
            var lastTr = await db.Set<TransferOrder>()
                .Where(x => EF.Functions.Like(x.OrderNumber, pattern))
                .OrderByDescending(x => x.OrderNumber)
                .Select(x => x.OrderNumber)
                .FirstOrDefaultAsync(ct);
            lastNumber = lastTr;
        }

        var seq = 1;
        if (lastNumber != null)
        {
            var parts = lastNumber.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var last))
                seq = last + 1;
        }

        return $"{prefix}-{year}{seq:D4}";
    }
}
