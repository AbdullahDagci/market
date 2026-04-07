using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class LotService(DbContext db) : ILotService
{
    public async Task<PagedResult<InventoryLotDto>> GetLotsPagedAsync(LotFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryLot>().AsNoTracking().AsQueryable();

        if (filter.ProductId.HasValue)
            query = query.Where(l => l.ProductId == filter.ProductId.Value);
        if (filter.Status.HasValue)
            query = query.Where(l => l.Status == filter.Status.Value);
        if (filter.ExpiringBefore.HasValue)
            query = query.Where(l => l.ExpiryDate != null && l.ExpiryDate <= filter.ExpiringBefore.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderBy(l => l.ExpiryDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return new PagedResult<InventoryLotDto>
        {
            Items = items.Select(l =>
            {
                products.TryGetValue(l.ProductId, out var product);
                return new InventoryLotDto(l.Id, l.ProductId, product?.Code, product?.Name,
                    l.LotNumber, l.ExpiryDate, l.ManufactureDate, l.Status, l.Notes);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<List<InventoryLotDto>> GetExpiringLotsAsync(int days, CancellationToken ct = default)
    {
        var threshold = DateTime.UtcNow.AddDays(days);
        var lots = await db.Set<InventoryLot>()
            .AsNoTracking()
            .Where(l => l.ExpiryDate != null && l.ExpiryDate <= threshold && l.Status == LotStatus.Active)
            .OrderBy(l => l.ExpiryDate)
            .ToListAsync(ct);

        var productIds = lots.Select(l => l.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return lots.Select(l =>
        {
            products.TryGetValue(l.ProductId, out var product);
            return new InventoryLotDto(l.Id, l.ProductId, product?.Code, product?.Name,
                l.LotNumber, l.ExpiryDate, l.ManufactureDate, l.Status, l.Notes);
        }).ToList();
    }

    public async Task<InventoryLotDto> UpdateLotStatusAsync(Guid lotId, UpdateLotStatusRequest request, CancellationToken ct = default)
    {
        var lot = await db.Set<InventoryLot>().FindAsync([lotId], ct)
            ?? throw new KeyNotFoundException($"Lot {lotId} not found");

        lot.Status = request.Status;
        await db.SaveChangesAsync(ct);

        var product = await db.Set<Product>()
            .Where(p => p.Id == lot.ProductId)
            .Select(p => new { p.Code, p.Name })
            .FirstOrDefaultAsync(ct);

        return new InventoryLotDto(lot.Id, lot.ProductId, product?.Code, product?.Name,
            lot.LotNumber, lot.ExpiryDate, lot.ManufactureDate, lot.Status, lot.Notes);
    }
}
