using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Enums;

namespace ERP.Domain.Features.Transfer.Entities;

public class Waybill : BaseEntity
{
    public string WaybillNumber { get; set; } = string.Empty;
    public Guid TransferShipmentId { get; set; }
    public DateTime WaybillDate { get; set; }
    public WaybillType WaybillType { get; set; }
    public string SourceName { get; set; } = string.Empty;
    public string SourceAddress { get; set; } = string.Empty;
    public string DestName { get; set; } = string.Empty;
    public string DestAddress { get; set; } = string.Empty;
    public string? VehiclePlate { get; set; }
    public string? DriverName { get; set; }
    public string? DriverTC { get; set; }
    public string? CarrierName { get; set; }
    public WaybillStatus Status { get; set; } = WaybillStatus.Created;
    public int TotalPackages { get; set; }
    public decimal? TotalWeight { get; set; }
    public string? Notes { get; set; }
    public string? PrintedBy { get; set; }
    public DateTime? PrintedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public string? ReceivedByName { get; set; }
    public string? ReceivedBySignature { get; set; }

    public TransferShipment TransferShipment { get; set; } = null!;
    public ICollection<WaybillLine> Lines { get; set; } = [];
}

public class WaybillLine : BaseEntity
{
    public Guid WaybillId { get; set; }
    public Guid TransferShipmentLineId { get; set; }
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string UnitName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public int? PackageCount { get; set; }
    public string? Notes { get; set; }

    public Waybill Waybill { get; set; } = null!;
    public TransferShipmentLine TransferShipmentLine { get; set; } = null!;
}
