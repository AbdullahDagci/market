using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Features.SystemAudit.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.BackgroundJobs;

public abstract class BaseRecurringJob(
    IServiceProvider serviceProvider,
    ILogger logger) : BackgroundService
{
    protected abstract string JobName { get; }
    protected abstract TimeSpan Interval { get; }
    protected abstract TimeSpan? PreferredTime { get; }
    protected abstract Task ExecuteJobAsync(IServiceScope scope, CancellationToken ct);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Wait for initial delay if preferred time is set
        if (PreferredTime.HasValue)
        {
            var now = DateTime.UtcNow;
            var target = now.Date.Add(PreferredTime.Value);
            if (target <= now) target = target.AddDays(1);
            var delay = target - now;
            logger.LogInformation("{Job}: waiting {Delay} until preferred time {Time}",
                JobName, delay, PreferredTime.Value);
            await Task.Delay(delay, stoppingToken);
        }

        await EnsureJobInfoExistsAsync(stoppingToken);

        while (!stoppingToken.IsCancellationRequested)
        {
            logger.LogInformation("{Job}: starting execution", JobName);

            try
            {
                using var scope = serviceProvider.CreateScope();
                await UpdateJobStatusAsync(scope, JobStatus.Running, null, stoppingToken);

                await ExecuteJobAsync(scope, stoppingToken);

                await UpdateJobStatusAsync(scope, JobStatus.Idle, null, stoppingToken);
                logger.LogInformation("{Job}: completed successfully", JobName);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "{Job}: failed with error", JobName);
                try
                {
                    using var scope = serviceProvider.CreateScope();
                    await UpdateJobStatusAsync(scope, JobStatus.Failed, ex.Message, stoppingToken);
                }
                catch { /* don't fail the loop */ }
            }

            await Task.Delay(Interval, stoppingToken);
        }
    }

    private async Task EnsureJobInfoExistsAsync(CancellationToken ct)
    {
        using var scope = serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var existing = await db.Set<BackgroundJobInfo>()
            .FirstOrDefaultAsync(j => j.JobName == JobName, ct);

        if (existing is null)
        {
            db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
            {
                Id = Guid.NewGuid(),
                JobName = JobName,
                Status = JobStatus.Idle,
                Description = $"Auto-registered: {JobName}",
                CreatedAt = DateTime.UtcNow,
                CreatedBy = "System"
            });
            await db.SaveChangesAsync(ct);
        }
    }

    private async Task UpdateJobStatusAsync(IServiceScope scope, JobStatus status, string? error, CancellationToken ct)
    {
        var db = scope.ServiceProvider.GetRequiredService<DbContext>();
        var job = await db.Set<BackgroundJobInfo>()
            .FirstOrDefaultAsync(j => j.JobName == JobName, ct);

        if (job is null) return;

        job.Status = status;
        job.LastError = error;

        if (status == JobStatus.Running)
        {
            job.LastRunAt = DateTime.UtcNow;
        }

        if (status is JobStatus.Idle or JobStatus.Failed)
        {
            job.NextRunAt = DateTime.UtcNow.Add(Interval);
        }

        await db.SaveChangesAsync(ct);
    }
}
