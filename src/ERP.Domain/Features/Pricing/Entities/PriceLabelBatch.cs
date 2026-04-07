using ERP.Domain.Common;
using ERP.Domain.Entities;

namespace ERP.Domain.Features.Pricing.Entities;

public class PriceLabelBatch : BaseEntity
{
    public string BatchNumber { get; set; } = string.Empty;
    public Guid StoreId { get; set; }
    public PriceLabelStatus Status { get; set; } = PriceLabelStatus.Pending;
    public int TotalLabels { get; set; }
    public int PrintedLabels { get; set; }

    // Navigation
    public Store Store { get; set; } = null!;
    public ICollection<PriceLabelItem> Items { get; set; } = [];
}
