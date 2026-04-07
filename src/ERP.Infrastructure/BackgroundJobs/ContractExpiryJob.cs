using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class ContractExpiryJob(
    IServiceProvider serviceProvider,
    ILogger<ContractExpiryJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "ContractExpiryJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(24);
    protected override TimeSpan? PreferredTime => null;

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var now = DateTime.UtcNow;

        var expiredContracts = await db.Set<PurchaseContract>()
            .Where(c => c.Status == PurchaseContractStatus.Active && c.EndDate < now)
            .ToListAsync(ct);

        foreach (var contract in expiredContracts)
        {
            contract.Status = PurchaseContractStatus.Expired;
            contract.UpdatedAt = now;
            contract.UpdatedBy = "System/ContractExpiryJob";
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("ContractExpiryJob: expired {Count} contracts", expiredContracts.Count);
    }
}
