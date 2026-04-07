using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class InventoryAlertService(DbContext db) : IInventoryAlertService
{
    public async Task CheckAndCreateAlertsAsync(Guid productId, Guid locationId, CancellationToken ct = default)
    {
        var balance = await db.Set<InventoryBalance>()
            .FirstOrDefaultAsync(b => b.ProductId == productId && b.LocationId == locationId, ct);

        if (balance == null) return;

        var policy = await db.Set<ProductStockPolicy>()
            .FirstOrDefaultAsync(p => p.ProductId == productId, ct);

        if (policy == null) return;

        // Negative stock
        if (balance.Quantity < 0)
        {
            await CreateAlertIfNotExistsAsync(productId, balance.LocationType, locationId,
                AlertType.NegativeStock, AlertSeverity.Critical,
                $"Negative stock detected. Current quantity: {balance.Quantity}", ct);
        }

        // Below minimum stock
        if (balance.Quantity > 0 && balance.Quantity < policy.MinStockLevel)
        {
            await CreateAlertIfNotExistsAsync(productId, balance.LocationType, locationId,
                AlertType.BelowMinStock, AlertSeverity.Warning,
                $"Stock below minimum level. Current: {balance.Quantity}, Min: {policy.MinStockLevel}", ct);
        }

        // Below reorder point
        if (balance.Quantity <= policy.ReorderPoint && policy.ReorderPoint > 0)
        {
            await CreateAlertIfNotExistsAsync(productId, balance.LocationType, locationId,
                AlertType.BelowReorderPoint, AlertSeverity.Info,
                $"Stock at or below reorder point. Current: {balance.Quantity}, Reorder Point: {policy.ReorderPoint}", ct);

            // Create reorder suggestion if not exists
            var existingSuggestion = await db.Set<ReorderSuggestion>()
                .AnyAsync(s => s.ProductId == productId && s.LocationId == locationId && s.Status == ReorderStatus.Pending, ct);

            if (!existingSuggestion && policy.ReorderQuantity > 0)
            {
                var preferredSupplier = await db.Set<ProductSupplier>()
                    .Where(ps => ps.ProductId == productId && ps.IsPreferred)
                    .Select(ps => (Guid?)ps.SupplierId)
                    .FirstOrDefaultAsync(ct);

                db.Set<ReorderSuggestion>().Add(new ReorderSuggestion
                {
                    ProductId = productId,
                    LocationType = balance.LocationType,
                    LocationId = locationId,
                    CurrentQuantity = balance.Quantity,
                    ReorderPoint = policy.ReorderPoint,
                    SuggestedQuantity = policy.ReorderQuantity,
                    PreferredSupplierId = preferredSupplier,
                    EstimatedLeadTimeDays = policy.LeadTimeDays,
                    Status = ReorderStatus.Pending
                });
            }
        }

        // Overstock
        if (policy.MaxStockLevel > 0 && balance.Quantity > policy.MaxStockLevel)
        {
            await CreateAlertIfNotExistsAsync(productId, balance.LocationType, locationId,
                AlertType.Overstock, AlertSeverity.Info,
                $"Stock above maximum level. Current: {balance.Quantity}, Max: {policy.MaxStockLevel}", ct);
        }

        await db.SaveChangesAsync(ct);
    }

    public async Task<PagedResult<StockAlertDto>> GetAlertsPagedAsync(AlertFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<StockAlert>().AsNoTracking().AsQueryable();

        if (filter.AlertType.HasValue)
            query = query.Where(a => a.AlertType == filter.AlertType.Value);
        if (filter.Severity.HasValue)
            query = query.Where(a => a.Severity == filter.Severity.Value);
        if (filter.IsRead.HasValue)
            query = query.Where(a => a.IsRead == filter.IsRead.Value);
        if (filter.IsResolved.HasValue)
            query = query.Where(a => a.IsResolved == filter.IsResolved.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return new PagedResult<StockAlertDto>
        {
            Items = items.Select(a =>
            {
                products.TryGetValue(a.ProductId, out var product);
                return new StockAlertDto(a.Id, a.ProductId, product?.Code, product?.Name,
                    a.LocationType, a.LocationId, a.AlertType, a.Severity,
                    a.Message, a.IsRead, a.IsResolved, a.CreatedAt);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<List<AlertSummaryDto>> GetAlertSummaryAsync(CancellationToken ct = default)
    {
        return await db.Set<StockAlert>()
            .AsNoTracking()
            .Where(a => !a.IsResolved)
            .GroupBy(a => new { a.AlertType, a.Severity })
            .Select(g => new AlertSummaryDto(g.Key.AlertType, g.Key.Severity, g.Count()))
            .ToListAsync(ct);
    }

    public async Task MarkAsReadAsync(Guid id, CancellationToken ct = default)
    {
        var alert = await db.Set<StockAlert>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Alert {id} not found");
        alert.IsRead = true;
        await db.SaveChangesAsync(ct);
    }

    public async Task MarkAsResolvedAsync(Guid id, CancellationToken ct = default)
    {
        var alert = await db.Set<StockAlert>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Alert {id} not found");
        alert.IsResolved = true;
        alert.ResolvedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    private async Task CreateAlertIfNotExistsAsync(
        Guid productId, LocationType locationType, Guid locationId,
        AlertType alertType, AlertSeverity severity, string message, CancellationToken ct)
    {
        var exists = await db.Set<StockAlert>()
            .AnyAsync(a => a.ProductId == productId && a.LocationId == locationId
                && a.AlertType == alertType && !a.IsResolved, ct);

        if (!exists)
        {
            db.Set<StockAlert>().Add(new StockAlert
            {
                ProductId = productId,
                LocationType = locationType,
                LocationId = locationId,
                AlertType = alertType,
                Severity = severity,
                Message = message
            });
        }
    }
}
