using ERP.Domain.Common;

namespace ERP.Domain.Features.Counting.Entities;

public class StockCountItem : BaseEntity
{
    public Guid StockCountId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal SystemQuantity { get; set; }
    public decimal CountedQuantity { get; set; }
    public decimal Difference { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public StockCount StockCount { get; set; } = null!;
}
