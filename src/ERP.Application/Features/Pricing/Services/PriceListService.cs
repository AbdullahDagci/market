using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Domain.Features.Pricing.Entities;
using ERP.Domain.Features.Pricing.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Pricing.Services;

public class PriceListService(DbContext db) : IPriceListService
{
    public async Task<PagedResult<PriceListDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<PriceList>().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.Name.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderBy(x => x.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new PriceListDto(x.Id, x.Name, x.Description, x.IsDefault, x.IsActive))
            .ToListAsync(ct);

        return new PagedResult<PriceListDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<PriceListDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<PriceList>()
            .Include(x => x.Items)
            .Where(x => x.Id == id)
            .Select(x => new PriceListDetailDto(
                x.Id, x.Name, x.Description, x.IsDefault, x.IsActive,
                x.Items.Select(i => new PriceListItemDto(i.Id, i.PriceListId, i.ProductId, i.UnitPrice, i.MinPrice, i.EffectiveFrom, i.EffectiveTo)).ToList()))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<PriceListDto> CreateAsync(CreatePriceListRequest request, CancellationToken ct = default)
    {
        if (request.IsDefault)
            await ClearDefaultFlagAsync(ct);

        var entity = new PriceList { Name = request.Name, Description = request.Description, IsDefault = request.IsDefault, IsActive = request.IsActive };
        db.Set<PriceList>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new PriceListDto(entity.Id, entity.Name, entity.Description, entity.IsDefault, entity.IsActive);
    }

    public async Task<PriceListDto> UpdateAsync(Guid id, UpdatePriceListRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<PriceList>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"PriceList {id} not found");

        if (request.IsDefault && !entity.IsDefault)
            await ClearDefaultFlagAsync(ct);

        entity.Name = request.Name;
        entity.Description = request.Description;
        entity.IsDefault = request.IsDefault;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);
        return new PriceListDto(entity.Id, entity.Name, entity.Description, entity.IsDefault, entity.IsActive);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<PriceList>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"PriceList {id} not found");
        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<PriceListItemDto> AddItemAsync(Guid priceListId, CreatePriceListItemRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<PriceList>().FindAsync([priceListId], ct)
            ?? throw new KeyNotFoundException($"PriceList {priceListId} not found");

        var item = new PriceListItem
        {
            PriceListId = priceListId,
            ProductId = request.ProductId,
            UnitPrice = request.UnitPrice,
            MinPrice = request.MinPrice,
            EffectiveFrom = request.EffectiveFrom,
            EffectiveTo = request.EffectiveTo
        };
        db.Set<PriceListItem>().Add(item);
        await db.SaveChangesAsync(ct);

        await RecordPriceHistoryAsync(request.ProductId, null, request.UnitPrice, PriceSource.PriceList, ct);

        return new PriceListItemDto(item.Id, item.PriceListId, item.ProductId, item.UnitPrice, item.MinPrice, item.EffectiveFrom, item.EffectiveTo);
    }

    public async Task<PriceListItemDto> UpdateItemAsync(Guid priceListId, Guid itemId, UpdatePriceListItemRequest request, CancellationToken ct = default)
    {
        var item = await db.Set<PriceListItem>().FirstOrDefaultAsync(x => x.Id == itemId && x.PriceListId == priceListId, ct)
            ?? throw new KeyNotFoundException($"PriceListItem {itemId} not found");

        var oldPrice = item.UnitPrice;
        item.UnitPrice = request.UnitPrice;
        item.MinPrice = request.MinPrice;
        item.EffectiveFrom = request.EffectiveFrom;
        item.EffectiveTo = request.EffectiveTo;
        await db.SaveChangesAsync(ct);

        if (oldPrice != request.UnitPrice)
            await RecordPriceHistoryAsync(item.ProductId, oldPrice, request.UnitPrice, PriceSource.PriceList, ct);

        return new PriceListItemDto(item.Id, item.PriceListId, item.ProductId, item.UnitPrice, item.MinPrice, item.EffectiveFrom, item.EffectiveTo);
    }

    public async Task RemoveItemAsync(Guid priceListId, Guid itemId, CancellationToken ct = default)
    {
        var item = await db.Set<PriceListItem>().FirstOrDefaultAsync(x => x.Id == itemId && x.PriceListId == priceListId, ct)
            ?? throw new KeyNotFoundException($"PriceListItem {itemId} not found");
        db.Set<PriceListItem>().Remove(item);
        await db.SaveChangesAsync(ct);
    }

    private async Task ClearDefaultFlagAsync(CancellationToken ct)
    {
        var defaults = await db.Set<PriceList>().Where(x => x.IsDefault).ToListAsync(ct);
        foreach (var d in defaults) d.IsDefault = false;
    }

    private async Task RecordPriceHistoryAsync(Guid productId, decimal? oldPrice, decimal newPrice, PriceSource source, CancellationToken ct)
    {
        var history = new PriceHistory
        {
            ProductId = productId,
            OldPrice = oldPrice ?? 0,
            NewPrice = newPrice,
            Source = source,
            ChangeDate = DateTime.UtcNow
        };
        db.Set<PriceHistory>().Add(history);
        await db.SaveChangesAsync(ct);
    }
}
