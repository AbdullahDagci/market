using ERP.Application.Common;
using ERP.Application.Features.Integration.DTOs;
using ERP.Domain.Features.Integration.Entities;
using ERP.Domain.Features.Integration.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Integration.Services;

public class OutboxService(DbContext db) : IOutboxService
{
    public async Task<PagedResult<OutboxMessageDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<OutboxMessage>().AsQueryable();
        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new OutboxMessageDto(x.Id, x.EventType, x.Payload, x.Status, x.RetryCount, x.NextRetryAt, x.Error, x.ProcessedAt, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<OutboxMessageDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task PublishAsync(string eventType, string payload, CancellationToken ct = default)
    {
        var msg = new OutboxMessage { EventType = eventType, Payload = payload };
        db.Set<OutboxMessage>().Add(msg);
        await db.SaveChangesAsync(ct);
    }

    public async Task<List<OutboxMessageDto>> GetPendingAsync(int batchSize = 50, CancellationToken ct = default)
    {
        return await db.Set<OutboxMessage>()
            .Where(x => x.Status == OutboxMessageStatus.Pending && (x.NextRetryAt == null || x.NextRetryAt <= DateTime.UtcNow))
            .OrderBy(x => x.CreatedAt)
            .Take(batchSize)
            .Select(x => new OutboxMessageDto(x.Id, x.EventType, x.Payload, x.Status, x.RetryCount, x.NextRetryAt, x.Error, x.ProcessedAt, x.CreatedAt))
            .ToListAsync(ct);
    }

    public async Task MarkProcessedAsync(Guid id, CancellationToken ct = default)
    {
        var msg = await db.Set<OutboxMessage>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"OutboxMessage {id} not found");
        msg.Status = OutboxMessageStatus.Completed;
        msg.ProcessedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task MarkFailedAsync(Guid id, string error, CancellationToken ct = default)
    {
        var msg = await db.Set<OutboxMessage>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"OutboxMessage {id} not found");
        msg.RetryCount++;
        msg.Error = error;
        if (msg.RetryCount >= 5)
            msg.Status = OutboxMessageStatus.Failed;
        else
            msg.NextRetryAt = DateTime.UtcNow.AddMinutes(Math.Pow(2, msg.RetryCount));
        await db.SaveChangesAsync(ct);
    }
}
