using ERP.Domain.Common;

namespace ERP.Domain.Features.Pricing.Entities;

public class StorePriceOverride : BaseEntity
{
    public Guid StoreId { get; set; }
    public Guid ProductId { get; set; }
    public decimal OverridePrice { get; set; }
    public decimal? MinPrice { get; set; }
    public DateTime EffectiveFrom { get; set; }
    public DateTime? EffectiveTo { get; set; }
    public bool IsActive { get; set; } = true;
}
