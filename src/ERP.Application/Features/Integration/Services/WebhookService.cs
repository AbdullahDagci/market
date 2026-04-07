using ERP.Application.Common;
using ERP.Application.Features.Integration.DTOs;
using ERP.Domain.Features.Integration.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Integration.Services;

public class WebhookService(DbContext db) : IWebhookService
{
    public async Task<PagedResult<WebhookDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<Webhook>().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.Name.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderBy(x => x.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new WebhookDto(x.Id, x.Name, x.Url, x.EventTypes, x.IsActive, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<WebhookDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<WebhookDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<Webhook>()
            .Include(x => x.Deliveries.OrderByDescending(d => d.CreatedAt).Take(20))
            .Where(x => x.Id == id)
            .Select(x => new WebhookDetailDto(
                x.Id, x.Name, x.Url, x.EventTypes, x.IsActive, x.Secret, x.Headers, x.CreatedAt,
                x.Deliveries.Select(d => new WebhookDeliveryDto(d.Id, d.WebhookId, d.EventType, d.Payload, d.ResponseCode, d.Success, d.AttemptCount, d.DeliveredAt)).ToList()))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<WebhookDto> CreateAsync(CreateWebhookRequest request, CancellationToken ct = default)
    {
        var entity = new Webhook
        {
            Name = request.Name,
            Url = request.Url,
            EventTypes = request.EventTypes,
            Secret = request.Secret,
            Headers = request.Headers
        };
        db.Set<Webhook>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new WebhookDto(entity.Id, entity.Name, entity.Url, entity.EventTypes, entity.IsActive, entity.CreatedAt);
    }

    public async Task<WebhookDto> UpdateAsync(Guid id, UpdateWebhookRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Webhook>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Webhook {id} not found");
        entity.Name = request.Name;
        entity.Url = request.Url;
        entity.EventTypes = request.EventTypes;
        entity.IsActive = request.IsActive;
        entity.Secret = request.Secret;
        entity.Headers = request.Headers;
        await db.SaveChangesAsync(ct);
        return new WebhookDto(entity.Id, entity.Name, entity.Url, entity.EventTypes, entity.IsActive, entity.CreatedAt);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Webhook>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Webhook {id} not found");
        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
}
