using ERP.Domain.Features.Transfer.Enums;
using ERP.Domain.Inventory.Enums;

namespace ERP.Application.Features.Transfer.DTOs;

// ── Store Requisition ──

public record StoreRequisitionDto(
    Guid Id,
    string RequisitionNumber,
    Guid RequestingStoreId,
    string? StoreName,
    string RequestedBy,
    DateTime RequestDate,
    RequisitionStatus Status,
    RequisitionPriority Priority,
    string? Notes,
    string? ApprovedBy,
    DateTime? ApprovedAt,
    string? RejectionReason,
    DateTime CreatedAt,
    List<StoreRequisitionLineDto>? Lines);

public record StoreRequisitionLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    Guid UnitId,
    string? UnitName,
    decimal RequestedQuantity,
    decimal ApprovedQuantity,
    decimal FulfilledQuantity,
    string? Notes);

public class CreateStoreRequisitionRequest
{
    public Guid RequestingStoreId { get; set; }
    public RequisitionPriority Priority { get; set; } = RequisitionPriority.Normal;
    public string? Notes { get; set; }
    public List<CreateStoreRequisitionLineRequest> Lines { get; set; } = [];
}

public class CreateStoreRequisitionLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public string? Notes { get; set; }
}

public class UpdateStoreRequisitionRequest
{
    public RequisitionPriority Priority { get; set; }
    public string? Notes { get; set; }
    public List<CreateStoreRequisitionLineRequest> Lines { get; set; } = [];
}

public class ApproveRequisitionLineRequest
{
    public Guid LineId { get; set; }
    public decimal ApprovedQuantity { get; set; }
}

public class ApproveRequisitionRequest
{
    public List<ApproveRequisitionLineRequest> Lines { get; set; } = [];
}

public class RejectRequisitionRequest
{
    public string Reason { get; set; } = string.Empty;
}

// ── Transfer Order ──

public record TransferOrderDto(
    Guid Id,
    string OrderNumber,
    TransferType TransferType,
    LocationType SourceLocationType,
    Guid SourceLocationId,
    string? SourceLocationName,
    LocationType DestLocationType,
    Guid DestLocationId,
    string? DestLocationName,
    TransferOrderStatus Status,
    Guid? StoreRequisitionId,
    string? RequisitionNumber,
    string RequestedBy,
    DateTime RequestDate,
    string? Notes,
    string? ApprovedBy,
    DateTime? ApprovedAt,
    DateTime CreatedAt,
    List<TransferOrderLineDto>? Lines);

public record TransferOrderLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    Guid UnitId,
    string? UnitName,
    decimal RequestedQuantity,
    decimal ShippedQuantity,
    decimal ReceivedQuantity,
    Guid? StoreRequisitionLineId);

public record TransferOrderLookupDto(Guid Id, string OrderNumber, string Description);

public class CreateTransferOrderRequest
{
    public TransferType TransferType { get; set; }
    public LocationType SourceLocationType { get; set; }
    public Guid SourceLocationId { get; set; }
    public LocationType DestLocationType { get; set; }
    public Guid DestLocationId { get; set; }
    public string? Notes { get; set; }
    public List<CreateTransferOrderLineRequest> Lines { get; set; } = [];
}

public class CreateTransferOrderLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal RequestedQuantity { get; set; }
}

public class UpdateTransferOrderRequest
{
    public string? Notes { get; set; }
    public List<CreateTransferOrderLineRequest> Lines { get; set; } = [];
}

// ── Transfer Shipment ──

public record TransferShipmentDto(
    Guid Id,
    string ShipmentNumber,
    Guid TransferOrderId,
    string? OrderNumber,
    string ShippedBy,
    DateTime ShipmentDate,
    string? Notes,
    string? VehiclePlate,
    string? DriverName,
    DateTime CreatedAt,
    List<TransferShipmentLineDto>? Lines,
    WaybillDto? Waybill);

public record TransferShipmentLineDto(
    Guid Id,
    Guid TransferOrderLineId,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    decimal ShippedQuantity,
    Guid UnitId,
    string? UnitName,
    Guid? LotId);

public class CreateShipmentRequest
{
    public string? VehiclePlate { get; set; }
    public string? DriverName { get; set; }
    public string? Notes { get; set; }
    public List<CreateShipmentLineRequest> Lines { get; set; } = [];
}

public class CreateShipmentLineRequest
{
    public Guid TransferOrderLineId { get; set; }
    public decimal ShippedQuantity { get; set; }
    public Guid? LotId { get; set; }
}

// ── Waybill ──

public record WaybillDto(
    Guid Id,
    string WaybillNumber,
    Guid TransferShipmentId,
    string? ShipmentNumber,
    DateTime WaybillDate,
    WaybillType WaybillType,
    string SourceName,
    string SourceAddress,
    string DestName,
    string DestAddress,
    string? VehiclePlate,
    string? DriverName,
    string? DriverTC,
    string? CarrierName,
    WaybillStatus Status,
    int TotalPackages,
    decimal? TotalWeight,
    string? Notes,
    string? PrintedBy,
    DateTime? PrintedAt,
    DateTime? DeliveredAt,
    string? ReceivedByName,
    DateTime CreatedAt,
    List<WaybillLineDto>? Lines);

public record WaybillLineDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string UnitName,
    decimal Quantity,
    int? PackageCount,
    string? Notes);

public class UpdateWaybillRequest
{
    public string? VehiclePlate { get; set; }
    public string? DriverName { get; set; }
    public string? DriverTC { get; set; }
    public string? CarrierName { get; set; }
    public int? TotalPackages { get; set; }
    public decimal? TotalWeight { get; set; }
    public string? Notes { get; set; }
}

// ── Transfer Receipt ──

public record TransferReceiptDto(
    Guid Id,
    string ReceiptNumber,
    Guid TransferShipmentId,
    string? ShipmentNumber,
    Guid? WaybillId,
    string ReceivedBy,
    DateTime ReceiptDate,
    string? Notes,
    bool HasDiscrepancy,
    DateTime CreatedAt,
    List<TransferReceiptLineDto>? Lines,
    TransferDiscrepancyDto? Discrepancy);

public record TransferReceiptLineDto(
    Guid Id,
    Guid TransferShipmentLineId,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    decimal ExpectedQuantity,
    decimal ReceivedQuantity,
    Guid? LotId);

public class CreateReceiptRequest
{
    public Guid? WaybillId { get; set; }
    public string? Notes { get; set; }
    public List<CreateReceiptLineRequest> Lines { get; set; } = [];
}

public class CreateReceiptLineRequest
{
    public Guid TransferShipmentLineId { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public Guid? LotId { get; set; }
}

// ── Discrepancy ──

public record TransferDiscrepancyDto(
    Guid Id,
    string DiscrepancyNumber,
    Guid TransferReceiptId,
    string? ReceiptNumber,
    DiscrepancyStatus Status,
    string? ResolvedBy,
    DateTime? ResolvedAt,
    string? ResolutionNotes,
    DateTime CreatedAt,
    List<TransferDiscrepancyLineDto>? Lines);

public record TransferDiscrepancyLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    decimal ExpectedQuantity,
    decimal ReceivedQuantity,
    decimal DiscrepancyQuantity,
    DiscrepancyType DiscrepancyType,
    string? Notes,
    string? PhotoUrl,
    List<TransferDiscrepancyActionDto>? Actions);

public record TransferDiscrepancyActionDto(
    Guid Id,
    DiscrepancyActionType ActionType,
    string ActionBy,
    DateTime ActionAt,
    string? Notes,
    Guid? InventoryMovementId);

public class AddDiscrepancyActionRequest
{
    public DiscrepancyActionType ActionType { get; set; }
    public string? Notes { get; set; }
}

public class ResolveDiscrepancyRequest
{
    public string? ResolutionNotes { get; set; }
}

// ── Dashboard ──

public record TransferDashboardDto(
    int PendingRequisitions,
    int AwaitingShipment,
    int AwaitingReceipt,
    int OpenDiscrepancies);

// ── Filter Requests ──

public class RequisitionFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? StoreId { get; set; }
    public RequisitionStatus? Status { get; set; }
    public RequisitionPriority? Priority { get; set; }
}

public class TransferOrderFilterRequest : ERP.Application.Common.PagedRequest
{
    public TransferType? TransferType { get; set; }
    public TransferOrderStatus? Status { get; set; }
    public Guid? SourceLocationId { get; set; }
    public Guid? DestLocationId { get; set; }
}

public class WaybillFilterRequest : ERP.Application.Common.PagedRequest
{
    public WaybillStatus? Status { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
}

public class DiscrepancyFilterRequest : ERP.Application.Common.PagedRequest
{
    public DiscrepancyStatus? Status { get; set; }
}
