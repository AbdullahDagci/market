using ERP.Domain.Common;

namespace ERP.Domain.Features.Pricing.Entities;

public class PriceListItem : BaseEntity
{
    public Guid PriceListId { get; set; }
    public Guid ProductId { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal? MinPrice { get; set; }
    public DateTime EffectiveFrom { get; set; }
    public DateTime? EffectiveTo { get; set; }

    // Navigation
    public PriceList PriceList { get; set; } = null!;
}
