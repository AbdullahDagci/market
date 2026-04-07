using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Domain.Features.Pricing.Entities;
using ERP.Domain.Features.Pricing.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Pricing.Services;

public class StorePriceOverrideService(DbContext db) : IStorePriceOverrideService
{
    public async Task<PagedResult<StorePriceOverrideDto>> GetPagedAsync(PagedRequest request, Guid? storeId = null, CancellationToken ct = default)
    {
        var query = db.Set<StorePriceOverride>().AsQueryable();
        if (storeId.HasValue) query = query.Where(x => x.StoreId == storeId.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new StorePriceOverrideDto(x.Id, x.StoreId, x.ProductId, x.OverridePrice, x.MinPrice, x.EffectiveFrom, x.EffectiveTo, x.IsActive))
            .ToListAsync(ct);

        return new PagedResult<StorePriceOverrideDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<StorePriceOverrideDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var x = await db.Set<StorePriceOverride>().FindAsync([id], ct);
        return x is null ? null : new StorePriceOverrideDto(x.Id, x.StoreId, x.ProductId, x.OverridePrice, x.MinPrice, x.EffectiveFrom, x.EffectiveTo, x.IsActive);
    }

    public async Task<StorePriceOverrideDto> CreateAsync(CreateStorePriceOverrideRequest request, CancellationToken ct = default)
    {
        var entity = new StorePriceOverride
        {
            StoreId = request.StoreId,
            ProductId = request.ProductId,
            OverridePrice = request.OverridePrice,
            MinPrice = request.MinPrice,
            EffectiveFrom = request.EffectiveFrom,
            EffectiveTo = request.EffectiveTo
        };
        db.Set<StorePriceOverride>().Add(entity);
        await db.SaveChangesAsync(ct);

        db.Set<PriceHistory>().Add(new PriceHistory
        {
            ProductId = request.ProductId,
            StoreId = request.StoreId,
            OldPrice = 0,
            NewPrice = request.OverridePrice,
            Source = PriceSource.StoreOverride,
            ChangeDate = DateTime.UtcNow
        });
        await db.SaveChangesAsync(ct);

        return new StorePriceOverrideDto(entity.Id, entity.StoreId, entity.ProductId, entity.OverridePrice, entity.MinPrice, entity.EffectiveFrom, entity.EffectiveTo, entity.IsActive);
    }

    public async Task<StorePriceOverrideDto> UpdateAsync(Guid id, UpdateStorePriceOverrideRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<StorePriceOverride>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"StorePriceOverride {id} not found");

        var oldPrice = entity.OverridePrice;
        entity.OverridePrice = request.OverridePrice;
        entity.MinPrice = request.MinPrice;
        entity.EffectiveFrom = request.EffectiveFrom;
        entity.EffectiveTo = request.EffectiveTo;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);

        if (oldPrice != request.OverridePrice)
        {
            db.Set<PriceHistory>().Add(new PriceHistory
            {
                ProductId = entity.ProductId,
                StoreId = entity.StoreId,
                OldPrice = oldPrice,
                NewPrice = request.OverridePrice,
                Source = PriceSource.StoreOverride,
                ChangeDate = DateTime.UtcNow
            });
            await db.SaveChangesAsync(ct);
        }

        return new StorePriceOverrideDto(entity.Id, entity.StoreId, entity.ProductId, entity.OverridePrice, entity.MinPrice, entity.EffectiveFrom, entity.EffectiveTo, entity.IsActive);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<StorePriceOverride>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"StorePriceOverride {id} not found");
        db.Set<StorePriceOverride>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }
}
