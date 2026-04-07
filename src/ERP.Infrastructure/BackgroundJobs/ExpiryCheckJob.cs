using ERP.Domain.Catalog.Entities;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Features.Waste.Entities;
using ERP.Domain.Features.Waste.Enums;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class ExpiryCheckJob(
    IServiceProvider serviceProvider,
    ILogger<ExpiryCheckJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "ExpiryCheckJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(24);
    protected override TimeSpan? PreferredTime => TimeSpan.FromHours(2); // 02:00 UTC

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var now = DateTime.UtcNow;

        // 1. Find expired lots (ExpiryDate < now, Status = Active)
        var expiredLots = await db.Set<InventoryLot>()
            .Where(l => l.Status == LotStatus.Active && l.ExpiryDate != null && l.ExpiryDate < now)
            .ToListAsync(ct);

        foreach (var lot in expiredLots)
        {
            lot.Status = LotStatus.Expired;
            lot.UpdatedAt = now;
            lot.UpdatedBy = "System/ExpiryCheckJob";

            // Create ExpiredLot alert
            db.Set<StockAlert>().Add(new StockAlert
            {
                Id = Guid.NewGuid(),
                ProductId = lot.ProductId,
                AlertType = AlertType.ExpiredLot,
                Severity = AlertSeverity.Critical,
                Message = $"Lot {lot.LotNumber} has expired (Expiry: {lot.ExpiryDate:yyyy-MM-dd})",
                CreatedAt = now,
                CreatedBy = "System/ExpiryCheckJob"
            });
        }

        logger.LogInformation("ExpiryCheckJob: marked {Count} lots as expired", expiredLots.Count);

        // 2. Find lots approaching expiry (ShelfLifeWarningDays)
        var policies = await db.Set<ProductStockPolicy>()
            .Where(p => p.ExpiryTrackingRequired && p.ShelfLifeWarningDays > 0)
            .ToListAsync(ct);

        var warningCount = 0;
        foreach (var policy in policies)
        {
            var warningDate = now.AddDays(policy.ShelfLifeWarningDays);
            var expiringLots = await db.Set<InventoryLot>()
                .Where(l => l.ProductId == policy.ProductId
                    && l.Status == LotStatus.Active
                    && l.ExpiryDate != null
                    && l.ExpiryDate <= warningDate
                    && l.ExpiryDate > now)
                .ToListAsync(ct);

            foreach (var lot in expiringLots)
            {
                // Check if alert already exists
                var alertExists = await db.Set<StockAlert>()
                    .AnyAsync(a => a.ProductId == lot.ProductId
                        && a.AlertType == AlertType.ExpiringLot
                        && !a.IsResolved
                        && a.Message.Contains(lot.LotNumber), ct);

                if (!alertExists)
                {
                    db.Set<StockAlert>().Add(new StockAlert
                    {
                        Id = Guid.NewGuid(),
                        ProductId = lot.ProductId,
                        AlertType = AlertType.ExpiringLot,
                        Severity = AlertSeverity.Warning,
                        Message = $"Lot {lot.LotNumber} expiring on {lot.ExpiryDate:yyyy-MM-dd} (within {policy.ShelfLifeWarningDays} days)",
                        CreatedAt = now,
                        CreatedBy = "System/ExpiryCheckJob"
                    });
                    warningCount++;
                }
            }
        }

        logger.LogInformation("ExpiryCheckJob: created {Count} expiring-lot warnings", warningCount);

        // Save expired lots and warnings before querying for AutoWaste
        await db.SaveChangesAsync(ct);

        // 3. AutoWaste for expired lots with ExpiryAction=AutoWaste
        var autoWastePolicies = await db.Set<ProductStockPolicy>()
            .Where(p => p.ExpiryAction == ExpiryAction.AutoWaste)
            .Select(p => p.ProductId)
            .ToListAsync(ct);

        if (autoWastePolicies.Count > 0)
        {
            var autoWasteLots = await db.Set<InventoryLot>()
                .Where(l => autoWastePolicies.Contains(l.ProductId)
                    && l.Status == LotStatus.Expired)
                .ToListAsync(ct);

            if (autoWasteLots.Count > 0)
            {
                // Group by product to get balances
                var wasteRecord = new WasteRecord
                {
                    Id = Guid.NewGuid(),
                    WasteNumber = $"WR-AUTO-{now:yyyyMMddHHmmss}",
                    WasteDate = now,
                    Status = WasteRecordStatus.Submitted,
                    Notes = "Auto-generated by ExpiryCheckJob for expired lots",
                    CreatedAt = now,
                    CreatedBy = "System/ExpiryCheckJob"
                };

                foreach (var lot in autoWasteLots)
                {
                    var balance = await db.Set<InventoryBalance>()
                        .Where(b => b.ProductId == lot.ProductId && b.LotId == lot.Id)
                        .FirstOrDefaultAsync(ct);

                    if (balance is not null && balance.Quantity > 0)
                    {
                        wasteRecord.LocationId = balance.LocationId;
                        wasteRecord.Items.Add(new WasteRecordItem
                        {
                            Id = Guid.NewGuid(),
                            ProductId = lot.ProductId,
                            Quantity = balance.Quantity,
                            UnitCost = balance.AverageCost,
                            TotalCost = balance.Quantity * balance.AverageCost,
                            ReasonCode = WasteReasonCode.Expired,
                            Notes = $"Auto-waste for expired lot {lot.LotNumber}",
                            CreatedAt = now,
                            CreatedBy = "System/ExpiryCheckJob"
                        });
                    }
                }

                if (wasteRecord.Items.Count > 0)
                {
                    wasteRecord.TotalCost = wasteRecord.Items.Sum(i => i.TotalCost);
                    db.Set<WasteRecord>().Add(wasteRecord);
                    logger.LogInformation("ExpiryCheckJob: auto-waste record created with {Count} items", wasteRecord.Items.Count);
                }
            }
        }

        await db.SaveChangesAsync(ct);
    }
}
