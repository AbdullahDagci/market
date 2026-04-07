using ERP.Application.Features.Inventory.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public class ReservationExpiryJob(
    IServiceProvider serviceProvider,
    ILogger<ReservationExpiryJob> logger) : BaseRecurringJob(serviceProvider, logger)
{
    protected override string JobName => "ReservationExpiryJob";
    protected override TimeSpan Interval => TimeSpan.FromHours(1);
    protected override TimeSpan? PreferredTime => null;

    protected override async Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct)
    {
        var reservationService = scope.ServiceProvider.GetRequiredService<IInventoryReservationService>();
        await reservationService.ExpireOverdueAsync(ct);
        logger.LogInformation("ReservationExpiryJob: expired overdue reservations");
    }
}
