using ERP.Application.Common;
using ERP.Application.Features.Integration.DTOs;
using ERP.Domain.Features.Integration.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Integration.Services;

public class IntegrationLogService(DbContext db) : IIntegrationLogService
{
    public async Task<PagedResult<IntegrationLogDto>> GetPagedAsync(IntegrationLogFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<IntegrationLog>().AsQueryable();
        if (filter.Direction.HasValue) query = query.Where(x => x.Direction == filter.Direction.Value);
        if (!string.IsNullOrWhiteSpace(filter.System)) query = query.Where(x => x.System == filter.System);
        if (filter.IsSuccess.HasValue) query = query.Where(x => x.IsSuccess == filter.IsSuccess.Value);
        if (filter.FromDate.HasValue) query = query.Where(x => x.CreatedAt >= filter.FromDate.Value);
        if (filter.ToDate.HasValue) query = query.Where(x => x.CreatedAt <= filter.ToDate.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new IntegrationLogDto(x.Id, x.Direction, x.System, x.Operation, x.IsSuccess, x.ErrorMessage, x.DurationMs, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<IntegrationLogDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<IntegrationLogDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var x = await db.Set<IntegrationLog>().FindAsync([id], ct);
        return x is null ? null : new IntegrationLogDetailDto(x.Id, x.Direction, x.System, x.Operation, x.IsSuccess, x.Request, x.Response, x.ErrorMessage, x.DurationMs, x.CreatedAt);
    }
}
