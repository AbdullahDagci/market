using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Transfer.Enums;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Transfer.Services;

public class TransferOrderService(
    DbContext db,
    ICurrentUserService currentUser,
    IInventoryService inventoryService,
    ILogger<TransferOrderService> logger) : ITransferOrderService
{
    public async Task<PagedResult<TransferOrderDto>> GetPagedAsync(TransferOrderFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<TransferOrder>().AsNoTracking().AsQueryable();

        if (filter.TransferType.HasValue)
            query = query.Where(x => x.TransferType == filter.TransferType.Value);
        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.SourceLocationId.HasValue)
            query = query.Where(x => x.SourceLocationId == filter.SourceLocationId.Value);
        if (filter.DestLocationId.HasValue)
            query = query.Where(x => x.DestLocationId == filter.DestLocationId.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.OrderNumber.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        query = filter.SortBy?.ToLowerInvariant() switch
        {
            "ordernumber" => filter.SortDescending ? query.OrderByDescending(x => x.OrderNumber) : query.OrderBy(x => x.OrderNumber),
            "requestdate" => filter.SortDescending ? query.OrderByDescending(x => x.RequestDate) : query.OrderBy(x => x.RequestDate),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };

        var items = await query
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new TransferOrderDto(
                x.Id, x.OrderNumber, x.TransferType,
                x.SourceLocationType, x.SourceLocationId, null,
                x.DestLocationType, x.DestLocationId, null,
                x.Status, x.StoreRequisitionId, null,
                x.RequestedBy, x.RequestDate, x.Notes,
                x.ApprovedBy, x.ApprovedAt, x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<TransferOrderDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<TransferOrderDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferOrder>()
            .AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.StoreRequisition)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var lines = entity.Lines.Select(l => new TransferOrderLineDto(
            l.Id, l.ProductId,
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Code).FirstOrDefault(),
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Name).FirstOrDefault(),
            l.ProductVariantId, l.UnitId,
            db.Set<Domain.Catalog.Entities.ProductUnit>().Where(u => u.Id == l.UnitId).Select(u => u.Name).FirstOrDefault(),
            l.RequestedQuantity, l.ShippedQuantity, l.ReceivedQuantity, l.StoreRequisitionLineId)).ToList();

        return new TransferOrderDto(
            entity.Id, entity.OrderNumber, entity.TransferType,
            entity.SourceLocationType, entity.SourceLocationId, null,
            entity.DestLocationType, entity.DestLocationId, null,
            entity.Status, entity.StoreRequisitionId, entity.StoreRequisition?.RequisitionNumber,
            entity.RequestedBy, entity.RequestDate, entity.Notes,
            entity.ApprovedBy, entity.ApprovedAt, entity.CreatedAt, lines);
    }

    public async Task<TransferOrderDto> CreateAsync(CreateTransferOrderRequest request, CancellationToken ct = default)
    {
        var number = await GenerateOrderNumberAsync(ct);

        var entity = new TransferOrder
        {
            OrderNumber = number,
            TransferType = request.TransferType,
            SourceLocationType = request.SourceLocationType,
            SourceLocationId = request.SourceLocationId,
            DestLocationType = request.DestLocationType,
            DestLocationId = request.DestLocationId,
            RequestedBy = currentUser.UserName ?? "system",
            RequestDate = DateTime.UtcNow,
            Notes = request.Notes,
            Status = TransferOrderStatus.Draft
        };

        foreach (var line in request.Lines)
        {
            entity.Lines.Add(new TransferOrderLine
            {
                TransferOrderId = entity.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.RequestedQuantity
            });
        }

        db.Set<TransferOrder>().Add(entity);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferOrder {Number} created manually", number);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task<TransferOrderDto> UpdateAsync(Guid id, UpdateTransferOrderRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferOrder>().Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Transfer order not found");

        if (entity.Status != TransferOrderStatus.Draft)
            throw new InvalidOperationException("Only Draft orders can be updated");

        entity.Notes = request.Notes;

        db.Set<TransferOrderLine>().RemoveRange(entity.Lines);
        entity.Lines.Clear();

        foreach (var line in request.Lines)
        {
            entity.Lines.Add(new TransferOrderLine
            {
                TransferOrderId = entity.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.RequestedQuantity
            });
        }

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task ApproveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferOrder>().Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Transfer order not found");

        if (entity.Status != TransferOrderStatus.Draft)
            throw new InvalidOperationException("Only Draft orders can be approved");

        // Reserve stock at source location
        foreach (var line in entity.Lines)
        {
            await inventoryService.ReserveStockAsync(new CreateReservationRequest
            {
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                LocationType = entity.SourceLocationType,
                LocationId = entity.SourceLocationId,
                Quantity = line.RequestedQuantity,
                ReservationType = ReservationType.TransferOrder,
                ReferenceDocumentId = entity.Id,
                ExpiresAt = DateTime.UtcNow.AddDays(30)
            }, ct);
        }

        entity.Status = TransferOrderStatus.Approved;
        entity.ApprovedBy = currentUser.UserName ?? "system";
        entity.ApprovedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferOrder {Number} approved, stock reserved", entity.OrderNumber);
    }

    public async Task CancelAsync(Guid id, string? reason, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferOrder>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Transfer order not found");

        if (entity.Status is not (TransferOrderStatus.Draft or TransferOrderStatus.Approved))
            throw new InvalidOperationException("Only Draft or Approved orders can be cancelled");

        // Release reservations if Approved
        if (entity.Status == TransferOrderStatus.Approved)
        {
            var reservations = await db.Set<Domain.Inventory.Entities.InventoryReservation>()
                .Where(r => r.ReferenceDocumentId == entity.Id && r.Status == ReservationStatus.Active)
                .ToListAsync(ct);

            foreach (var res in reservations)
                res.Status = ReservationStatus.Released;
        }

        entity.Status = TransferOrderStatus.Cancelled;
        entity.CancelledBy = currentUser.UserName ?? "system";
        entity.CancelledAt = DateTime.UtcNow;
        entity.CancelReason = reason;
        await db.SaveChangesAsync(ct);
    }

    public async Task<List<TransferOrderLookupDto>> LookupAsync(string? search, CancellationToken ct = default)
    {
        var query = db.Set<TransferOrder>().AsNoTracking()
            .Where(x => x.Status == TransferOrderStatus.Approved || x.Status == TransferOrderStatus.Shipped);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(x => x.OrderNumber.Contains(search));

        return await query.OrderByDescending(x => x.CreatedAt).Take(20)
            .Select(x => new TransferOrderLookupDto(
                x.Id, x.OrderNumber,
                x.SourceLocationType + " → " + x.DestLocationType))
            .ToListAsync(ct);
    }

    private async Task<string> GenerateOrderNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"TR-{year}%";
        var last = await db.Set<TransferOrder>()
            .Where(x => EF.Functions.Like(x.OrderNumber, pattern))
            .OrderByDescending(x => x.OrderNumber)
            .Select(x => x.OrderNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (last != null)
        {
            var parts = last.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var n))
                seq = n + 1;
        }

        return $"TR-{year}{seq:D4}";
    }
}
