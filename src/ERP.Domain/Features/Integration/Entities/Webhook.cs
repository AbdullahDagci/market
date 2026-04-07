using ERP.Domain.Common;

namespace ERP.Domain.Features.Integration.Entities;

public class Webhook : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public string EventTypes { get; set; } = string.Empty; // comma-separated
    public bool IsActive { get; set; } = true;
    public string? Secret { get; set; }
    public string? Headers { get; set; } // JSON

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    // Navigation
    public ICollection<WebhookDelivery> Deliveries { get; set; } = [];
}
