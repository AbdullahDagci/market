using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Enums;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Features.Transfer.Entities;

public class TransferOrder : BaseEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public TransferType TransferType { get; set; }
    public LocationType SourceLocationType { get; set; }
    public Guid SourceLocationId { get; set; }
    public LocationType DestLocationType { get; set; }
    public Guid DestLocationId { get; set; }
    public TransferOrderStatus Status { get; set; } = TransferOrderStatus.Draft;
    public Guid? StoreRequisitionId { get; set; }
    public string RequestedBy { get; set; } = string.Empty;
    public DateTime RequestDate { get; set; }
    public string? Notes { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? CancelledBy { get; set; }
    public DateTime? CancelledAt { get; set; }
    public string? CancelReason { get; set; }

    public StoreRequisition? StoreRequisition { get; set; }
    public ICollection<TransferOrderLine> Lines { get; set; } = [];
    public ICollection<TransferShipment> Shipments { get; set; } = [];
}

public class TransferOrderLine : BaseEntity
{
    public Guid TransferOrderId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public decimal ShippedQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public Guid? StoreRequisitionLineId { get; set; }

    public TransferOrder TransferOrder { get; set; } = null!;
    public StoreRequisitionLine? StoreRequisitionLine { get; set; }
}
