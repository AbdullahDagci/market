using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventoryTransit : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? LotId { get; set; }
    public decimal Quantity { get; set; }
    public Guid? UnitId { get; set; }
    public LocationType SourceLocationType { get; set; }
    public Guid SourceLocationId { get; set; }
    public LocationType DestLocationType { get; set; }
    public Guid DestLocationId { get; set; }
    public Guid? ShipmentDocumentId { get; set; }
    public DateTime ShipmentDate { get; set; }
    public DateTime? ExpectedArrivalDate { get; set; }
    public TransitStatus Status { get; set; } = TransitStatus.InTransit;
}
