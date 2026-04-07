using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Domain.Features.Pricing.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Pricing.Services;

public class PriceHistoryService(DbContext db) : IPriceHistoryService
{
    public async Task<PagedResult<PriceHistoryDto>> GetPagedAsync(PriceHistoryFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<PriceHistory>().AsQueryable();
        if (filter.ProductId.HasValue) query = query.Where(x => x.ProductId == filter.ProductId.Value);
        if (filter.StoreId.HasValue) query = query.Where(x => x.StoreId == filter.StoreId.Value);
        if (filter.FromDate.HasValue) query = query.Where(x => x.ChangeDate >= filter.FromDate.Value);
        if (filter.ToDate.HasValue) query = query.Where(x => x.ChangeDate <= filter.ToDate.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.ChangeDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new PriceHistoryDto(x.Id, x.ProductId, x.StoreId, x.OldPrice, x.NewPrice, x.Source, x.ChangedBy, x.ChangeDate, x.Notes))
            .ToListAsync(ct);

        return new PagedResult<PriceHistoryDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }
}
