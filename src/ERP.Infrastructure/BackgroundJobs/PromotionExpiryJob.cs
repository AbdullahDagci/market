using ERP.Domain.Features.Pricing.Entities;
using ERP.Domain.Features.Pricing.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class PromotionExpiryJob(
    IServiceProvider serviceProvider,
    ILogger<PromotionExpiryJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "PromotionExpiryJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(24);
    protected override TimeSpan? PreferredTime => null;

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var now = DateTime.UtcNow;

        var expiredPromotions = await db.Set<Promotion>()
            .Where(p => p.Status == PromotionStatus.Active && p.EndDate < now)
            .ToListAsync(ct);

        foreach (var promo in expiredPromotions)
        {
            promo.Status = PromotionStatus.Expired;
            promo.UpdatedAt = now;
            promo.UpdatedBy = "System/PromotionExpiryJob";
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("PromotionExpiryJob: expired {Count} promotions", expiredPromotions.Count);
    }
}
