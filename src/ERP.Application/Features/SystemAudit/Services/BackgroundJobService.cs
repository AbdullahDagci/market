using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Features.SystemAudit.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.SystemAudit.Services;

public class BackgroundJobService(DbContext db) : IBackgroundJobService
{
    public async Task<List<BackgroundJobInfoDto>> GetAllAsync(CancellationToken ct = default)
    {
        return await db.Set<BackgroundJobInfo>()
            .OrderBy(x => x.JobName)
            .Select(x => new BackgroundJobInfoDto(x.Id, x.JobName, x.CronExpression, x.LastRunAt, x.NextRunAt, x.Status, x.LastError, x.Description))
            .ToListAsync(ct);
    }

    public async Task<BackgroundJobInfoDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var x = await db.Set<BackgroundJobInfo>().FindAsync([id], ct);
        return x is null ? null : new BackgroundJobInfoDto(x.Id, x.JobName, x.CronExpression, x.LastRunAt, x.NextRunAt, x.Status, x.LastError, x.Description);
    }

    public async Task<BackgroundJobInfoDto> UpdateAsync(Guid id, UpdateBackgroundJobRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<BackgroundJobInfo>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"BackgroundJobInfo {id} not found");
        entity.CronExpression = request.CronExpression;
        entity.Status = request.Status;
        entity.Description = request.Description;
        await db.SaveChangesAsync(ct);
        return new BackgroundJobInfoDto(entity.Id, entity.JobName, entity.CronExpression, entity.LastRunAt, entity.NextRunAt, entity.Status, entity.LastError, entity.Description);
    }

    public async Task TriggerAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<BackgroundJobInfo>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"BackgroundJobInfo {id} not found");
        entity.Status = JobStatus.Running;
        entity.LastRunAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task UpdateStatusAsync(Guid id, JobStatus status, string? error = null, CancellationToken ct = default)
    {
        var entity = await db.Set<BackgroundJobInfo>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"BackgroundJobInfo {id} not found");
        entity.Status = status;
        entity.LastError = error;
        await db.SaveChangesAsync(ct);
    }
}
