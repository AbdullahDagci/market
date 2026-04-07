using ERP.Domain.Common;
using ERP.Domain.Features.Pricing.Enums;

namespace ERP.Domain.Features.Pricing.Entities;

public class Promotion : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public PromotionType Type { get; set; }
    public PromotionStatus Status { get; set; } = PromotionStatus.Draft;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? StoreScope { get; set; } // null = all stores, or comma-separated store IDs
    public int Priority { get; set; }
    public bool IsStackable { get; set; }

    // Happy Hour
    public bool TimeRestrictionEnabled { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }
    public List<int>? ApplicableDaysOfWeek { get; set; }

    // Targeted Promotion
    public TargetAudience TargetAudience { get; set; } = TargetAudience.All;
    public Guid? TargetCardCategoryId { get; set; }
    public decimal? TargetMinPurchaseHistory { get; set; }
    public decimal? TargetMinLoyaltyPoints { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    // Navigation
    public ICollection<PromotionRule> Rules { get; set; } = [];
}
