using ERP.Application.Common;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Features.SystemAudit.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.SystemAudit.Services;

public class AuditLogService(DbContext db) : IAuditLogService
{
    public async Task<PagedResult<AuditLogDto>> GetPagedAsync(AuditLogFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<AuditLog>().AsQueryable();
        if (!string.IsNullOrWhiteSpace(filter.EntityName)) query = query.Where(x => x.EntityName == filter.EntityName);
        if (!string.IsNullOrWhiteSpace(filter.EntityId)) query = query.Where(x => x.EntityId == filter.EntityId);
        if (filter.Action.HasValue) query = query.Where(x => x.Action == filter.Action.Value);
        if (!string.IsNullOrWhiteSpace(filter.UserId)) query = query.Where(x => x.UserId == filter.UserId);
        if (filter.FromDate.HasValue) query = query.Where(x => x.Timestamp >= filter.FromDate.Value);
        if (filter.ToDate.HasValue) query = query.Where(x => x.Timestamp <= filter.ToDate.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.Timestamp)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new AuditLogDto(x.Id, x.EntityName, x.EntityId, x.Action, x.OldValues, x.NewValues, x.UserId, x.UserName, x.Timestamp, x.IpAddress))
            .ToListAsync(ct);

        return new PagedResult<AuditLogDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task CreateAsync(string entityName, string entityId, AuditAction action, string? oldValues, string? newValues, string? userId, string? userName, string? ipAddress, CancellationToken ct = default)
    {
        var log = new AuditLog
        {
            Id = Guid.NewGuid(),
            EntityName = entityName,
            EntityId = entityId,
            Action = action,
            OldValues = oldValues,
            NewValues = newValues,
            UserId = userId,
            UserName = userName,
            Timestamp = DateTime.UtcNow,
            IpAddress = ipAddress
        };
        db.Set<AuditLog>().Add(log);
        await db.SaveChangesAsync(ct);
    }
}
