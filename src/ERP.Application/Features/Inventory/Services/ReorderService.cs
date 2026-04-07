using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class ReorderService(DbContext db) : IReorderService
{
    public async Task<PagedResult<ReorderSuggestionDto>> GetSuggestionsPagedAsync(ReorderFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<ReorderSuggestion>().AsNoTracking().AsQueryable();

        if (filter.Status.HasValue)
            query = query.Where(s => s.Status == filter.Status.Value);
        if (filter.LocationId.HasValue)
            query = query.Where(s => s.LocationId == filter.LocationId.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(s => s.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        var supplierIds = items.Where(i => i.PreferredSupplierId.HasValue).Select(i => i.PreferredSupplierId!.Value).Distinct().ToList();
        var suppliers = supplierIds.Count > 0
            ? await db.Set<Supplier>()
                .Where(s => supplierIds.Contains(s.Id))
                .Select(s => new { s.Id, s.Name })
                .ToDictionaryAsync(s => s.Id, ct)
            : [];

        return new PagedResult<ReorderSuggestionDto>
        {
            Items = items.Select(s =>
            {
                products.TryGetValue(s.ProductId, out var product);
                suppliers.TryGetValue(s.PreferredSupplierId ?? Guid.Empty, out var supplier);
                return new ReorderSuggestionDto(s.Id, s.ProductId, product?.Code, product?.Name,
                    s.LocationType, s.LocationId, s.CurrentQuantity, s.ReorderPoint,
                    s.SuggestedQuantity, s.PreferredSupplierId, supplier?.Name,
                    s.EstimatedLeadTimeDays, s.Status);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task ConvertToRequestAsync(ConvertSuggestionsRequest request, CancellationToken ct = default)
    {
        var suggestions = await db.Set<ReorderSuggestion>()
            .Where(s => request.SuggestionIds.Contains(s.Id) && s.Status == ReorderStatus.Pending)
            .ToListAsync(ct);

        var convertedDocId = Guid.NewGuid();
        foreach (var suggestion in suggestions)
        {
            suggestion.Status = ReorderStatus.Converted;
            suggestion.ConvertedToDocumentType = request.TargetDocumentType;
            suggestion.ConvertedToDocumentId = convertedDocId;
        }

        await db.SaveChangesAsync(ct);
    }

    public async Task DismissAsync(Guid id, CancellationToken ct = default)
    {
        var suggestion = await db.Set<ReorderSuggestion>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Reorder suggestion {id} not found");

        suggestion.Status = ReorderStatus.Dismissed;
        await db.SaveChangesAsync(ct);
    }
}
