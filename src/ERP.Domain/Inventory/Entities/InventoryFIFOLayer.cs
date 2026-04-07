using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventoryFIFOLayer : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public Guid? LotId { get; set; }
    public DateTime ReceivedDate { get; set; }
    public Guid MovementLineId { get; set; }
    public decimal OriginalQuantity { get; set; }
    public decimal RemainingQuantity { get; set; }
    public decimal UnitCost { get; set; }
}
