using ERP.Application.Common;
using ERP.Application.Features.Counting.DTOs;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Domain.Features.Counting.Entities;
using ERP.Domain.Features.Counting.Enums;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Counting.Services;

public class StockCountService(DbContext db, IInventoryService inventoryService) : IStockCountService
{
    public async Task<PagedResult<StockCountDto>> GetPagedAsync(StockCountFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<StockCount>().AsQueryable();
        if (filter.LocationId.HasValue) query = query.Where(x => x.LocationId == filter.LocationId.Value);
        if (filter.Status.HasValue) query = query.Where(x => x.Status == filter.Status.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.CountNumber.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new StockCountDto(x.Id, x.CountNumber, x.LocationId, x.CountType, x.Status, x.StartedAt, x.CompletedAt, x.ApprovedBy, x.ApprovedAt, x.Notes, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<StockCountDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<StockCountDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<StockCount>()
            .Include(x => x.Items)
            .Where(x => x.Id == id)
            .Select(x => new StockCountDetailDto(
                x.Id, x.CountNumber, x.LocationId, x.CountType, x.Status, x.StartedAt, x.CompletedAt, x.ApprovedBy, x.ApprovedAt, x.Notes, x.CreatedAt,
                x.Items.Select(i => new StockCountItemDto(i.Id, i.StockCountId, i.ProductId, i.ProductVariantId, i.SystemQuantity, i.CountedQuantity, i.Difference, i.Notes)).ToList()))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<StockCountDto> CreateAsync(CreateStockCountRequest request, CancellationToken ct = default)
    {
        var count = await db.Set<StockCount>().CountAsync(ct);
        var entity = new StockCount
        {
            CountNumber = $"SC-{count + 1:D6}",
            LocationId = request.LocationId,
            CountType = request.CountType,
            Notes = request.Notes
        };
        db.Set<StockCount>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new StockCountDto(entity.Id, entity.CountNumber, entity.LocationId, entity.CountType, entity.Status, entity.StartedAt, entity.CompletedAt, entity.ApprovedBy, entity.ApprovedAt, entity.Notes, entity.CreatedAt);
    }

    public async Task StartAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StockCount>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"StockCount {id} not found");
        if (entity.Status != StockCountStatus.Draft)
            throw new InvalidOperationException("Only draft counts can be started");
        entity.Status = StockCountStatus.InProgress;
        entity.StartedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<StockCountItemDto> AddItemAsync(Guid countId, AddStockCountItemRequest request, CancellationToken ct = default)
    {
        var count = await db.Set<StockCount>().FindAsync([countId], ct)
            ?? throw new KeyNotFoundException($"StockCount {countId} not found");
        if (count.Status != StockCountStatus.InProgress)
            throw new InvalidOperationException("Items can only be added to in-progress counts");

        var systemQty = await inventoryService.GetAvailableQuantityAsync(request.ProductId, request.ProductVariantId, count.LocationId, ct);

        var item = new StockCountItem
        {
            StockCountId = countId,
            ProductId = request.ProductId,
            ProductVariantId = request.ProductVariantId,
            SystemQuantity = systemQty,
            CountedQuantity = request.CountedQuantity,
            Difference = request.CountedQuantity - systemQty,
            Notes = request.Notes
        };
        db.Set<StockCountItem>().Add(item);
        await db.SaveChangesAsync(ct);
        return new StockCountItemDto(item.Id, item.StockCountId, item.ProductId, item.ProductVariantId, item.SystemQuantity, item.CountedQuantity, item.Difference, item.Notes);
    }

    public async Task CompleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StockCount>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"StockCount {id} not found");
        if (entity.Status != StockCountStatus.InProgress)
            throw new InvalidOperationException("Only in-progress counts can be completed");
        entity.Status = StockCountStatus.Completed;
        entity.CompletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task ApproveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StockCount>()
            .Include(x => x.Items)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new KeyNotFoundException($"StockCount {id} not found");
        if (entity.Status != StockCountStatus.Completed)
            throw new InvalidOperationException("Only completed counts can be approved");

        entity.Status = StockCountStatus.Approved;
        entity.ApprovedAt = DateTime.UtcNow;

        // Create inventory movements for differences
        var adjustmentItems = entity.Items.Where(x => x.Difference != 0).ToList();
        if (adjustmentItems.Count > 0)
        {
            var plusItems = adjustmentItems.Where(x => x.Difference > 0).ToList();
            var minusItems = adjustmentItems.Where(x => x.Difference < 0).ToList();

            if (plusItems.Count > 0)
            {
                await inventoryService.CreateMovementAsync(new CreateMovementRequest
                {
                    DocumentType = InventoryDocumentType.CountAdjustmentPlus,
                    DocumentId = entity.Id,
                    DocumentNumber = entity.CountNumber,
                    LocationId = entity.LocationId,
                    Notes = "Stock count adjustment (+)",
                    Lines = plusItems.Select(x => new CreateMovementLineRequest
                    {
                        ProductId = x.ProductId,
                        ProductVariantId = x.ProductVariantId,
                        Quantity = x.Difference,
                        UnitCost = 0
                    }).ToList()
                }, ct);
            }

            if (minusItems.Count > 0)
            {
                await inventoryService.CreateMovementAsync(new CreateMovementRequest
                {
                    DocumentType = InventoryDocumentType.CountAdjustmentMinus,
                    DocumentId = entity.Id,
                    DocumentNumber = entity.CountNumber,
                    LocationId = entity.LocationId,
                    Notes = "Stock count adjustment (-)",
                    Lines = minusItems.Select(x => new CreateMovementLineRequest
                    {
                        ProductId = x.ProductId,
                        ProductVariantId = x.ProductVariantId,
                        Quantity = Math.Abs(x.Difference),
                        UnitCost = 0
                    }).ToList()
                }, ct);
            }
        }

        await db.SaveChangesAsync(ct);
    }
}
