using ERP.Application.Common;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Domain.Features.SystemAudit.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.SystemAudit.Services;

public class NotificationService(DbContext db) : INotificationService
{
    public async Task<PagedResult<NotificationDto>> GetPagedAsync(NotificationFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<Notification>().AsQueryable();
        if (filter.UserId.HasValue) query = query.Where(x => x.UserId == filter.UserId.Value);
        if (filter.IsRead.HasValue) query = query.Where(x => x.IsRead == filter.IsRead.Value);
        if (filter.Type.HasValue) query = query.Where(x => x.Type == filter.Type.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new NotificationDto(x.Id, x.UserId, x.Title, x.Message, x.Type, x.IsRead, x.ReadAt, x.ReferenceType, x.ReferenceId, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<NotificationDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<NotificationDto> CreateAsync(CreateNotificationRequest request, CancellationToken ct = default)
    {
        var entity = new Notification
        {
            UserId = request.UserId,
            Title = request.Title,
            Message = request.Message,
            Type = request.Type,
            ReferenceType = request.ReferenceType,
            ReferenceId = request.ReferenceId
        };
        db.Set<Notification>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new NotificationDto(entity.Id, entity.UserId, entity.Title, entity.Message, entity.Type, entity.IsRead, entity.ReadAt, entity.ReferenceType, entity.ReferenceId, entity.CreatedAt);
    }

    public async Task MarkReadAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Notification>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Notification {id} not found");
        entity.IsRead = true;
        entity.ReadAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task MarkAllReadAsync(Guid userId, CancellationToken ct = default)
    {
        var unread = await db.Set<Notification>()
            .Where(x => x.UserId == userId && !x.IsRead)
            .ToListAsync(ct);
        foreach (var n in unread) { n.IsRead = true; n.ReadAt = DateTime.UtcNow; }
        await db.SaveChangesAsync(ct);
    }

    public async Task<int> GetUnreadCountAsync(Guid userId, CancellationToken ct = default)
    {
        return await db.Set<Notification>().CountAsync(x => x.UserId == userId && !x.IsRead, ct);
    }
}
