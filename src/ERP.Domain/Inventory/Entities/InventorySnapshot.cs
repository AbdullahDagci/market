using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventorySnapshot : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public DateTime SnapshotDate { get; set; }
    public decimal Quantity { get; set; }
    public decimal AverageCost { get; set; }
    public decimal TotalValue { get; set; }
}
