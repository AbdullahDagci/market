using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class InventoryReservationService(DbContext db) : IInventoryReservationService
{
    public async Task<PagedResult<InventoryReservationDto>> GetPagedAsync(ReservationFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryReservation>().AsNoTracking().AsQueryable();

        if (filter.Status.HasValue)
            query = query.Where(r => r.Status == filter.Status.Value);
        if (filter.ProductId.HasValue)
            query = query.Where(r => r.ProductId == filter.ProductId.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return new PagedResult<InventoryReservationDto>
        {
            Items = items.Select(r =>
            {
                products.TryGetValue(r.ProductId, out var product);
                return new InventoryReservationDto(r.Id, r.ProductId, product?.Code, product?.Name,
                    r.ProductVariantId, r.LocationType, r.LocationId, r.Quantity,
                    r.ReservationType, r.ReferenceDocumentId, r.ExpiresAt, r.Status);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task ReleaseAsync(Guid id, CancellationToken ct = default)
    {
        var reservation = await db.Set<InventoryReservation>()
            .FirstOrDefaultAsync(r => r.Id == id && r.Status == ReservationStatus.Active, ct)
            ?? throw new KeyNotFoundException($"Active reservation {id} not found");

        reservation.Status = ReservationStatus.Released;

        var balance = await db.Set<InventoryBalance>()
            .FirstOrDefaultAsync(b =>
                b.ProductId == reservation.ProductId &&
                b.ProductVariantId == reservation.ProductVariantId &&
                b.LocationId == reservation.LocationId, ct);

        if (balance != null)
            balance.ReservedQuantity = Math.Max(0, balance.ReservedQuantity - reservation.Quantity);

        await db.SaveChangesAsync(ct);
    }

    public async Task ExpireOverdueAsync(CancellationToken ct = default)
    {
        var expired = await db.Set<InventoryReservation>()
            .Where(r => r.Status == ReservationStatus.Active && r.ExpiresAt != null && r.ExpiresAt <= DateTime.UtcNow)
            .ToListAsync(ct);

        foreach (var reservation in expired)
        {
            reservation.Status = ReservationStatus.Expired;

            var balance = await db.Set<InventoryBalance>()
                .FirstOrDefaultAsync(b =>
                    b.ProductId == reservation.ProductId &&
                    b.ProductVariantId == reservation.ProductVariantId &&
                    b.LocationId == reservation.LocationId, ct);

            if (balance != null)
                balance.ReservedQuantity = Math.Max(0, balance.ReservedQuantity - reservation.Quantity);
        }

        if (expired.Count > 0)
            await db.SaveChangesAsync(ct);
    }
}
