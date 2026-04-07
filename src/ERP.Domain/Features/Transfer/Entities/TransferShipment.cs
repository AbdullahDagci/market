using ERP.Domain.Common;

namespace ERP.Domain.Features.Transfer.Entities;

public class TransferShipment : BaseEntity
{
    public string ShipmentNumber { get; set; } = string.Empty;
    public Guid TransferOrderId { get; set; }
    public string ShippedBy { get; set; } = string.Empty;
    public DateTime ShipmentDate { get; set; }
    public string? Notes { get; set; }
    public string? VehiclePlate { get; set; }
    public string? DriverName { get; set; }

    public TransferOrder TransferOrder { get; set; } = null!;
    public ICollection<TransferShipmentLine> Lines { get; set; } = [];
    public Waybill? Waybill { get; set; }
    public ICollection<TransferReceipt> Receipts { get; set; } = [];
}

public class TransferShipmentLine : BaseEntity
{
    public Guid TransferShipmentId { get; set; }
    public Guid TransferOrderLineId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal ShippedQuantity { get; set; }
    public Guid UnitId { get; set; }
    public Guid? LotId { get; set; }

    public TransferShipment TransferShipment { get; set; } = null!;
    public TransferOrderLine TransferOrderLine { get; set; } = null!;
}
