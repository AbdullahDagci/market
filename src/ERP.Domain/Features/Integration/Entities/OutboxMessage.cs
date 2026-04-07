using ERP.Domain.Common;
using ERP.Domain.Features.Integration.Enums;

namespace ERP.Domain.Features.Integration.Entities;

public class OutboxMessage : BaseEntity
{
    public string EventType { get; set; } = string.Empty;
    public string Payload { get; set; } = string.Empty;
    public OutboxMessageStatus Status { get; set; } = OutboxMessageStatus.Pending;
    public int RetryCount { get; set; }
    public DateTime? NextRetryAt { get; set; }
    public string? Error { get; set; }
    public DateTime? ProcessedAt { get; set; }
}
