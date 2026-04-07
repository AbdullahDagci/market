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

public class DiscrepancyService(
    DbContext db,
    ICurrentUserService currentUser,
    IInventoryService inventoryService,
    ILogger<DiscrepancyService> logger) : IDiscrepancyService
{
    public async Task<PagedResult<TransferDiscrepancyDto>> GetPagedAsync(DiscrepancyFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<TransferDiscrepancy>().AsNoTracking().AsQueryable();

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.DiscrepancyNumber.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        query = query.OrderByDescending(x => x.CreatedAt);

        var items = await query
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Include(x => x.TransferReceipt)
            .Select(x => new TransferDiscrepancyDto(
                x.Id, x.DiscrepancyNumber, x.TransferReceiptId,
                x.TransferReceipt.ReceiptNumber,
                x.Status, x.ResolvedBy, x.ResolvedAt, x.ResolutionNotes, x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<TransferDiscrepancyDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<TransferDiscrepancyDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferDiscrepancy>()
            .AsNoTracking()
            .Include(x => x.Lines).ThenInclude(l => l.Actions)
            .Include(x => x.TransferReceipt)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        return new TransferDiscrepancyDto(
            entity.Id, entity.DiscrepancyNumber, entity.TransferReceiptId,
            entity.TransferReceipt.ReceiptNumber,
            entity.Status, entity.ResolvedBy, entity.ResolvedAt, entity.ResolutionNotes, entity.CreatedAt,
            entity.Lines.Select(dl => new TransferDiscrepancyLineDto(
                dl.Id, dl.ProductId,
                db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == dl.ProductId).Select(p => p.Code).FirstOrDefault(),
                db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == dl.ProductId).Select(p => p.Name).FirstOrDefault(),
                dl.ExpectedQuantity, dl.ReceivedQuantity, dl.DiscrepancyQuantity,
                dl.DiscrepancyType, dl.Notes, dl.PhotoUrl,
                dl.Actions.Select(a => new TransferDiscrepancyActionDto(
                    a.Id, a.ActionType, a.ActionBy, a.ActionAt, a.Notes, a.InventoryMovementId)).ToList()
            )).ToList());
    }

    public async Task StartInvestigationAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferDiscrepancy>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Discrepancy not found");

        if (entity.Status != DiscrepancyStatus.Open)
            throw new InvalidOperationException("Only Open discrepancies can start investigation");

        entity.Status = DiscrepancyStatus.UnderInvestigation;
        await db.SaveChangesAsync(ct);
    }

    public async Task<TransferDiscrepancyActionDto> AddActionAsync(Guid discrepancyId, Guid lineId, AddDiscrepancyActionRequest request, CancellationToken ct = default)
    {
        var discrepancy = await db.Set<TransferDiscrepancy>()
            .Include(x => x.Lines)
            .Include(x => x.TransferReceipt).ThenInclude(r => r.TransferShipment).ThenInclude(s => s.TransferOrder)
            .FirstOrDefaultAsync(x => x.Id == discrepancyId, ct)
            ?? throw new InvalidOperationException("Discrepancy not found");

        if (discrepancy.Status is DiscrepancyStatus.Resolved or DiscrepancyStatus.Closed)
            throw new InvalidOperationException("Cannot add actions to resolved/closed discrepancies");

        var line = discrepancy.Lines.FirstOrDefault(l => l.Id == lineId)
            ?? throw new InvalidOperationException("Discrepancy line not found");

        var action = new TransferDiscrepancyAction
        {
            TransferDiscrepancyLineId = lineId,
            ActionType = request.ActionType,
            ActionBy = currentUser.UserName ?? "system",
            ActionAt = DateTime.UtcNow,
            Notes = request.Notes
        };

        // Handle inventory-affecting actions
        if (request.ActionType == DiscrepancyActionType.AdjustInventory)
        {
            var order = discrepancy.TransferReceipt.TransferShipment.TransferOrder;
            var movement = await inventoryService.CreateMovementAsync(new CreateMovementRequest
            {
                DocumentType = InventoryDocumentType.DiscrepancyAdjustment,
                DocumentId = discrepancy.Id,
                DocumentNumber = discrepancy.DiscrepancyNumber,
                MovementDate = DateTime.UtcNow,
                LocationType = order.DestLocationType,
                LocationId = order.DestLocationId,
                Notes = $"Discrepancy adjustment for {discrepancy.DiscrepancyNumber}",
                Lines =
                [
                    new CreateMovementLineRequest
                    {
                        ProductId = line.ProductId,
                        Quantity = line.DiscrepancyQuantity * (line.DiscrepancyType == DiscrepancyType.Shortage ? 1 : -1),
                        UnitCost = 0
                    }
                ]
            }, ct);

            action.InventoryMovementId = movement.Id;
        }

        db.Set<TransferDiscrepancyAction>().Add(action);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("Action {ActionType} added to discrepancy {Number} line {LineId}",
            request.ActionType, discrepancy.DiscrepancyNumber, lineId);

        return new TransferDiscrepancyActionDto(
            action.Id, action.ActionType, action.ActionBy, action.ActionAt, action.Notes, action.InventoryMovementId);
    }

    public async Task ResolveAsync(Guid id, ResolveDiscrepancyRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferDiscrepancy>()
            .Include(x => x.Lines).ThenInclude(l => l.Actions)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Discrepancy not found");

        if (entity.Status is DiscrepancyStatus.Resolved or DiscrepancyStatus.Closed)
            throw new InvalidOperationException("Discrepancy already resolved or closed");

        // All lines must have at least one action
        if (entity.Lines.Any(l => l.Actions.Count == 0))
            throw new InvalidOperationException("All discrepancy lines must have at least one action before resolving");

        entity.Status = DiscrepancyStatus.Resolved;
        entity.ResolvedBy = currentUser.UserName ?? "system";
        entity.ResolvedAt = DateTime.UtcNow;
        entity.ResolutionNotes = request.ResolutionNotes;
        await db.SaveChangesAsync(ct);
    }

    public async Task CloseAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferDiscrepancy>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Discrepancy not found");

        if (entity.Status != DiscrepancyStatus.Resolved)
            throw new InvalidOperationException("Only Resolved discrepancies can be closed");

        entity.Status = DiscrepancyStatus.Closed;
        await db.SaveChangesAsync(ct);
    }
}
