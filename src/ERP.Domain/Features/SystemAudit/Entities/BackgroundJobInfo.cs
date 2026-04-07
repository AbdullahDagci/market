using ERP.Domain.Common;
using ERP.Domain.Features.SystemAudit.Enums;

namespace ERP.Domain.Features.SystemAudit.Entities;

public class BackgroundJobInfo : BaseEntity
{
    public string JobName { get; set; } = string.Empty;
    public string? CronExpression { get; set; }
    public DateTime? LastRunAt { get; set; }
    public DateTime? NextRunAt { get; set; }
    public JobStatus Status { get; set; } = JobStatus.Idle;
    public string? LastError { get; set; }
    public string? Description { get; set; }
}
