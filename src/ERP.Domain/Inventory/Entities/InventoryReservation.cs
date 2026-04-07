using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventoryReservation : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public Guid? LotId { get; set; }
    public decimal Quantity { get; set; }
    public ReservationType ReservationType { get; set; }
    public Guid ReferenceDocumentId { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public ReservationStatus Status { get; set; } = ReservationStatus.Active;
}
