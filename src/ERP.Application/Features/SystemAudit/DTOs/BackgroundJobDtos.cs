using ERP.Domain.Features.SystemAudit.Enums;

namespace ERP.Application.Features.SystemAudit.DTOs;

public record BackgroundJobInfoDto(Guid Id, string JobName, string? CronExpression, DateTime? LastRunAt, DateTime? NextRunAt, JobStatus Status, string? LastError, string? Description);
public record UpdateBackgroundJobRequest(string? CronExpression, JobStatus Status, string? Description);
