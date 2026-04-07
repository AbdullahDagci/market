using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class DailySnapshotJob(
    IServiceProvider serviceProvider,
    ILogger<DailySnapshotJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "DailySnapshotJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(24);
    protected override TimeSpan? PreferredTime => TimeSpan.FromHours(3); // 03:00 UTC

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var now = DateTime.UtcNow;
        var snapshotDate = now.Date;

        // Check if snapshot already exists for today
        var exists = await db.Set<InventorySnapshot>()
            .AnyAsync(s => s.SnapshotDate == snapshotDate, ct);

        if (exists)
        {
            logger.LogInformation("DailySnapshotJob: snapshot for {Date} already exists, skipping", snapshotDate);
            return;
        }

        var balances = await db.Set<InventoryBalance>().ToListAsync(ct);

        var snapshots = balances.Select(b => new InventorySnapshot
        {
            Id = Guid.NewGuid(),
            ProductId = b.ProductId,
            ProductVariantId = b.ProductVariantId,
            LocationType = b.LocationType,
            LocationId = b.LocationId,
            SnapshotDate = snapshotDate,
            Quantity = b.Quantity,
            AverageCost = b.AverageCost,
            TotalValue = b.Quantity * b.AverageCost,
            CreatedAt = now,
            CreatedBy = "System/DailySnapshotJob"
        }).ToList();

        db.Set<InventorySnapshot>().AddRange(snapshots);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("DailySnapshotJob: created {Count} snapshots for {Date}",
            snapshots.Count, snapshotDate);
    }
}
