using ERP.Domain.Entities;
using ERP.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class CardExpiryJob(
    IServiceProvider serviceProvider,
    ILogger<CardExpiryJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "CardExpiryJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(24);
    protected override TimeSpan? PreferredTime => null;

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var now = DateTime.UtcNow;

        var expiredCards = await db.Set<CustomerCard>()
            .Where(c => c.Status == CardStatus.Active && c.ExpiresAt != null && c.ExpiresAt < now)
            .ToListAsync(ct);

        foreach (var card in expiredCards)
        {
            card.Status = CardStatus.Expired;
            card.UpdatedAt = now;
            card.UpdatedBy = "System/CardExpiryJob";
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("CardExpiryJob: expired {Count} cards", expiredCards.Count);
    }
}
