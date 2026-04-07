using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Transfer.Services;

public class TransferSuggestionService(
    DbContext db,
    ICurrentUserService currentUser,
    ILogger<TransferSuggestionService> logger) : ITransferSuggestionService
{
    public async Task<PagedResult<SuggestionListResponse>> GetPagedAsync(SuggestionFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<TransferSuggestion>().AsNoTracking().AsQueryable();

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.DestLocationId.HasValue)
            query = query.Where(x => x.DestLocationId == filter.DestLocationId.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x =>
                db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == x.ProductId).Select(p => p.Name).FirstOrDefault()!.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        query = filter.SortBy?.ToLowerInvariant() switch
        {
            "suggestedquantity" => filter.SortDescending ? query.OrderByDescending(x => x.SuggestedQuantity) : query.OrderBy(x => x.SuggestedQuantity),
            "status" => filter.SortDescending ? query.OrderByDescending(x => x.Status) : query.OrderBy(x => x.Status),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };

        var entities = await query
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = entities.Select(x => x.ProductId).Distinct().ToList();
        var productNames = await db.Set<Domain.Catalog.Entities.Product>()
            .Where(p => productIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id, p => p.Name, ct);

        var items = new List<SuggestionListResponse>();
        foreach (var x in entities)
        {
            var sourceName = await ResolveLocationNameAsync(x.SourceLocationType, x.SourceLocationId, ct);
            var destName = await ResolveLocationNameAsync(x.DestLocationType, x.DestLocationId, ct);
            items.Add(new SuggestionListResponse(
                x.Id, sourceName, destName,
                productNames.GetValueOrDefault(x.ProductId, ""),
                x.SuggestedQuantity, x.Status.ToString(), x.CreatedAt));
        }

        return new PagedResult<SuggestionListResponse> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<SuggestionResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferSuggestion>()
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var productName = await db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == entity.ProductId).Select(p => p.Name).FirstOrDefaultAsync(ct) ?? "";
        var productCode = await db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == entity.ProductId).Select(p => p.Code).FirstOrDefaultAsync(ct) ?? "";
        var sourceName = await ResolveLocationNameAsync(entity.SourceLocationType, entity.SourceLocationId, ct);
        var destName = await ResolveLocationNameAsync(entity.DestLocationType, entity.DestLocationId, ct);

        return new SuggestionResponse(
            entity.Id, sourceName, destName, entity.ProductId, productName, productCode,
            entity.SuggestedQuantity, entity.SourceCurrentStock, entity.DestCurrentStock,
            entity.Status.ToString(), entity.CreatedAt);
    }

    public async Task AcceptAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferSuggestion>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Suggestion not found");

        if (entity.Status != TransferSuggestionStatus.Pending)
            throw new InvalidOperationException("Only Pending suggestions can be accepted");

        entity.Status = TransferSuggestionStatus.Accepted;
        entity.ProcessedBy = currentUser.UserName ?? "system";
        entity.ProcessedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferSuggestion {Id} accepted by {User}", id, entity.ProcessedBy);
    }

    public async Task RejectAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferSuggestion>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Suggestion not found");

        if (entity.Status != TransferSuggestionStatus.Pending)
            throw new InvalidOperationException("Only Pending suggestions can be rejected");

        entity.Status = TransferSuggestionStatus.Rejected;
        entity.ProcessedBy = currentUser.UserName ?? "system";
        entity.ProcessedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferSuggestion {Id} rejected by {User}", id, entity.ProcessedBy);
    }

    private string GetLocationName(LocationType locationType, Guid locationId)
    {
        return locationType switch
        {
            LocationType.Warehouse => db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == locationId).Select(w => w.Name).FirstOrDefault() ?? "",
            LocationType.Store => db.Set<Domain.Entities.Store>().Where(s => s.Id == locationId).Select(s => s.Name).FirstOrDefault() ?? "",
            _ => ""
        };
    }

    private async Task<string> ResolveLocationNameAsync(LocationType locationType, Guid locationId, CancellationToken ct)
    {
        return locationType switch
        {
            LocationType.Warehouse => await db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == locationId).Select(w => w.Name).FirstOrDefaultAsync(ct) ?? "",
            LocationType.Store => await db.Set<Domain.Entities.Store>().Where(s => s.Id == locationId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "",
            _ => ""
        };
    }
}
