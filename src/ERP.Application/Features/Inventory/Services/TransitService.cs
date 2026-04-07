using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class TransitService(DbContext db) : ITransitService
{
    public async Task<PagedResult<InventoryTransitDto>> GetPagedAsync(TransitFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryTransit>().AsNoTracking().AsQueryable();

        if (filter.DestLocationId.HasValue)
            query = query.Where(t => t.DestLocationId == filter.DestLocationId.Value);
        if (filter.Status.HasValue)
            query = query.Where(t => t.Status == filter.Status.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(t => t.ShipmentDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return new PagedResult<InventoryTransitDto>
        {
            Items = items.Select(t =>
            {
                products.TryGetValue(t.ProductId, out var product);
                return new InventoryTransitDto(t.Id, t.ProductId, product?.Code, product?.Name,
                    t.ProductVariantId, t.Quantity, t.SourceLocationType, t.SourceLocationId,
                    t.DestLocationType, t.DestLocationId, t.ShipmentDate,
                    t.ExpectedArrivalDate, t.Status);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<List<TransitSummaryDto>> GetSummaryAsync(CancellationToken ct = default)
    {
        return await db.Set<InventoryTransit>()
            .AsNoTracking()
            .Where(t => t.Status == TransitStatus.InTransit)
            .GroupBy(t => new { t.DestLocationType, t.DestLocationId })
            .Select(g => new TransitSummaryDto(
                g.Key.DestLocationType, g.Key.DestLocationId, null,
                g.Count(), g.Sum(t => t.Quantity)))
            .ToListAsync(ct);
    }
}
