using ERP.Domain.Catalog.Entities;
using ERP.Domain.Common;

namespace ERP.Domain.Features.Pricing.Entities;

public class PriceLabelItem : BaseEntity
{
    public Guid PriceLabelBatchId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal? OldPrice { get; set; }
    public decimal NewPrice { get; set; }
    public LabelSize LabelSize { get; set; } = LabelSize.Standard;
    public bool IsPrinted { get; set; }
    public DateTime? PrintedAt { get; set; }

    // Navigation
    public PriceLabelBatch PriceLabelBatch { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
