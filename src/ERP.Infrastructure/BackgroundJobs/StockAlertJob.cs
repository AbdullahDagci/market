using ERP.Domain.Catalog.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class StockAlertJob(
    IServiceProvider serviceProvider,
    ILogger<StockAlertJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "StockAlertJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(1);
    protected override TimeSpan? PreferredTime => null;

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var now = DateTime.UtcNow;

        // Get all stock policies
        var policies = await db.Set<ProductStockPolicy>().ToListAsync(ct);
        var policyMap = policies.ToDictionary(p => p.ProductId);

        // Get aggregated balances per product+location
        var balances = await db.Set<InventoryBalance>()
            .GroupBy(b => new { b.ProductId, b.LocationType, b.LocationId })
            .Select(g => new
            {
                g.Key.ProductId,
                g.Key.LocationType,
                g.Key.LocationId,
                TotalQuantity = g.Sum(x => x.Quantity)
            })
            .ToListAsync(ct);

        var alertCount = 0;

        foreach (var balance in balances)
        {
            if (!policyMap.TryGetValue(balance.ProductId, out var policy))
                continue;

            var alerts = new List<(AlertType type, AlertSeverity severity, string message)>();

            if (balance.TotalQuantity < 0)
            {
                alerts.Add((AlertType.NegativeStock, AlertSeverity.Critical,
                    $"Negative stock detected: {balance.TotalQuantity}"));
            }
            else if (balance.TotalQuantity < policy.MinStockLevel)
            {
                alerts.Add((AlertType.BelowMinStock, AlertSeverity.Warning,
                    $"Stock {balance.TotalQuantity} below minimum {policy.MinStockLevel}"));
            }

            if (balance.TotalQuantity < policy.ReorderPoint && balance.TotalQuantity >= 0)
            {
                alerts.Add((AlertType.BelowReorderPoint, AlertSeverity.Warning,
                    $"Stock {balance.TotalQuantity} below reorder point {policy.ReorderPoint}"));

                // Create reorder suggestion if not already pending
                var existingSuggestion = await db.Set<ReorderSuggestion>()
                    .AnyAsync(r => r.ProductId == balance.ProductId
                        && r.LocationId == balance.LocationId
                        && r.Status == ReorderStatus.Pending, ct);

                if (!existingSuggestion)
                {
                    db.Set<ReorderSuggestion>().Add(new ReorderSuggestion
                    {
                        Id = Guid.NewGuid(),
                        ProductId = balance.ProductId,
                        LocationType = balance.LocationType,
                        LocationId = balance.LocationId,
                        CurrentQuantity = balance.TotalQuantity,
                        ReorderPoint = policy.ReorderPoint,
                        SuggestedQuantity = policy.ReorderQuantity,
                        EstimatedLeadTimeDays = policy.LeadTimeDays,
                        Status = ReorderStatus.Pending,
                        CreatedAt = now,
                        CreatedBy = "System/StockAlertJob"
                    });
                }
            }

            if (balance.TotalQuantity > policy.MaxStockLevel && policy.MaxStockLevel > 0)
            {
                alerts.Add((AlertType.Overstock, AlertSeverity.Info,
                    $"Stock {balance.TotalQuantity} exceeds maximum {policy.MaxStockLevel}"));
            }

            foreach (var (type, severity, message) in alerts)
            {
                // Check if unresolved alert already exists
                var exists = await db.Set<StockAlert>()
                    .AnyAsync(a => a.ProductId == balance.ProductId
                        && a.LocationId == balance.LocationId
                        && a.AlertType == type
                        && !a.IsResolved, ct);

                if (!exists)
                {
                    db.Set<StockAlert>().Add(new StockAlert
                    {
                        Id = Guid.NewGuid(),
                        ProductId = balance.ProductId,
                        LocationType = balance.LocationType,
                        LocationId = balance.LocationId,
                        AlertType = type,
                        Severity = severity,
                        Message = message,
                        CreatedAt = now,
                        CreatedBy = "System/StockAlertJob"
                    });
                    alertCount++;
                }
            }
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("StockAlertJob: created {Count} new alerts", alertCount);
    }
}
