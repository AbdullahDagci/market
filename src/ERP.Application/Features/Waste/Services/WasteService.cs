using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Waste.DTOs;
using ERP.Domain.Features.Waste.Entities;
using ERP.Domain.Features.Waste.Enums;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Waste.Services;

public class WasteService(DbContext db, IInventoryService inventoryService) : IWasteService
{
    public async Task<PagedResult<WasteRecordDto>> GetPagedAsync(WasteFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<WasteRecord>().AsQueryable();
        if (filter.LocationId.HasValue) query = query.Where(x => x.LocationId == filter.LocationId.Value);
        if (filter.Status.HasValue) query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.FromDate.HasValue) query = query.Where(x => x.WasteDate >= filter.FromDate.Value);
        if (filter.ToDate.HasValue) query = query.Where(x => x.WasteDate <= filter.ToDate.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new WasteRecordDto(x.Id, x.WasteNumber, x.LocationId, x.WasteDate, x.TotalCost, x.Status, x.Notes, x.ApprovedBy, x.ApprovedAt, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<WasteRecordDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<WasteRecordDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<WasteRecord>()
            .Include(x => x.Items)
            .Where(x => x.Id == id)
            .Select(x => new WasteRecordDetailDto(
                x.Id, x.WasteNumber, x.LocationId, x.WasteDate, x.TotalCost, x.Status, x.Notes, x.ApprovedBy, x.ApprovedAt, x.CreatedAt,
                x.Items.Select(i => new WasteRecordItemDto(i.Id, i.WasteRecordId, i.ProductId, i.Quantity, i.UnitCost, i.TotalCost, i.ReasonCode, i.PhotoUrl, i.Notes)).ToList()))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<WasteRecordDto> CreateAsync(CreateWasteRecordRequest request, CancellationToken ct = default)
    {
        var count = await db.Set<WasteRecord>().CountAsync(ct);
        var entity = new WasteRecord
        {
            WasteNumber = $"WR-{count + 1:D6}",
            LocationId = request.LocationId,
            WasteDate = request.WasteDate,
            Notes = request.Notes
        };
        db.Set<WasteRecord>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new WasteRecordDto(entity.Id, entity.WasteNumber, entity.LocationId, entity.WasteDate, entity.TotalCost, entity.Status, entity.Notes, entity.ApprovedBy, entity.ApprovedAt, entity.CreatedAt);
    }

    public async Task<WasteRecordItemDto> AddItemAsync(Guid recordId, AddWasteRecordItemRequest request, CancellationToken ct = default)
    {
        var record = await db.Set<WasteRecord>().FindAsync([recordId], ct)
            ?? throw new KeyNotFoundException($"WasteRecord {recordId} not found");
        if (record.Status != WasteRecordStatus.Draft)
            throw new InvalidOperationException("Items can only be added to draft records");

        var item = new WasteRecordItem
        {
            WasteRecordId = recordId,
            ProductId = request.ProductId,
            Quantity = request.Quantity,
            UnitCost = request.UnitCost,
            TotalCost = request.Quantity * request.UnitCost,
            ReasonCode = request.ReasonCode,
            PhotoUrl = request.PhotoUrl,
            Notes = request.Notes
        };
        db.Set<WasteRecordItem>().Add(item);

        record.TotalCost += item.TotalCost;
        await db.SaveChangesAsync(ct);
        return new WasteRecordItemDto(item.Id, item.WasteRecordId, item.ProductId, item.Quantity, item.UnitCost, item.TotalCost, item.ReasonCode, item.PhotoUrl, item.Notes);
    }

    public async Task SubmitAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<WasteRecord>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"WasteRecord {id} not found");
        if (entity.Status != WasteRecordStatus.Draft)
            throw new InvalidOperationException("Only draft records can be submitted");
        entity.Status = WasteRecordStatus.Submitted;
        await db.SaveChangesAsync(ct);
    }

    public async Task ApproveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<WasteRecord>()
            .Include(x => x.Items)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new KeyNotFoundException($"WasteRecord {id} not found");
        if (entity.Status != WasteRecordStatus.Submitted)
            throw new InvalidOperationException("Only submitted records can be approved");

        entity.Status = WasteRecordStatus.Approved;
        entity.ApprovedAt = DateTime.UtcNow;

        if (entity.Items.Count > 0)
        {
            await inventoryService.CreateMovementAsync(new CreateMovementRequest
            {
                DocumentType = InventoryDocumentType.WastePosting,
                DocumentId = entity.Id,
                DocumentNumber = entity.WasteNumber,
                LocationId = entity.LocationId,
                Notes = $"Waste record {entity.WasteNumber}",
                Lines = entity.Items.Select(x => new CreateMovementLineRequest
                {
                    ProductId = x.ProductId,
                    Quantity = x.Quantity,
                    UnitCost = x.UnitCost
                }).ToList()
            }, ct);
        }

        await db.SaveChangesAsync(ct);
    }

    public async Task RejectAsync(Guid id, string? reason, CancellationToken ct = default)
    {
        var entity = await db.Set<WasteRecord>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"WasteRecord {id} not found");
        if (entity.Status != WasteRecordStatus.Submitted)
            throw new InvalidOperationException("Only submitted records can be rejected");
        entity.Status = WasteRecordStatus.Rejected;
        entity.Notes = string.IsNullOrEmpty(reason) ? entity.Notes : $"{entity.Notes}\nRejection: {reason}";
        await db.SaveChangesAsync(ct);
    }
}
