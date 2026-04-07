using ERP.Domain.Common;

namespace ERP.Domain.Features.Pricing.Entities;

public class CouponUsage : BaseEntity
{
    public Guid CouponId { get; set; }
    public Guid SaleId { get; set; }
    public Guid? CustomerId { get; set; }
    public Guid StoreId { get; set; }
    public decimal DiscountApplied { get; set; }
    public DateTime UsedAt { get; set; }

    // Navigation
    public Coupon Coupon { get; set; } = null!;
}
