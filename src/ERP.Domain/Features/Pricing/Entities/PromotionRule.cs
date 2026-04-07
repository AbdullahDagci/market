using ERP.Domain.Common;

namespace ERP.Domain.Features.Pricing.Entities;

public class PromotionRule : BaseEntity
{
    public Guid PromotionId { get; set; }
    public Guid? ProductId { get; set; }
    public Guid? CategoryId { get; set; }
    public decimal? DiscountPercent { get; set; }
    public decimal? DiscountAmount { get; set; }
    public int? BuyQuantity { get; set; }
    public int? GetQuantity { get; set; }
    public decimal? MinPurchaseAmount { get; set; }

    // Navigation
    public Promotion Promotion { get; set; } = null!;
}
