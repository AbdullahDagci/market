using ERP.Domain.Common;

namespace ERP.Domain.Features.Integration.Entities;

public class WebhookDelivery : BaseEntity
{
    public Guid WebhookId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string Payload { get; set; } = string.Empty;
    public int? ResponseCode { get; set; }
    public string? ResponseBody { get; set; }
    public bool Success { get; set; }
    public int AttemptCount { get; set; }
    public DateTime? DeliveredAt { get; set; }

    // Navigation
    public Webhook Webhook { get; set; } = null!;
}
