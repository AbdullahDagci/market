using ERP.Domain.Catalog.Enums;
using ERP.Domain.Inventory.Enums;

namespace ERP.Application.Features.Inventory.DTOs;

// ── Balance ──
public record InventoryBalanceDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    LocationType LocationType,
    Guid LocationId,
    string? LocationName,
    decimal Quantity,
    decimal ReservedQuantity,
    decimal AvailableQuantity,
    decimal AverageCost,
    decimal LastCost,
    decimal TotalValue);

public record BalanceByProductDto(
    LocationType LocationType,
    Guid LocationId,
    string? LocationName,
    decimal Quantity,
    decimal ReservedQuantity,
    decimal AvailableQuantity,
    decimal TransitQuantity);

public record ValuationDto(
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    LocationType LocationType,
    Guid LocationId,
    string? LocationName,
    decimal Quantity,
    decimal UnitCost,
    decimal TotalValue,
    CostingMethod CostingMethod);

// ── Movement ──
public record InventoryMovementDto(
    Guid Id,
    InventoryDocumentType DocumentType,
    Guid DocumentId,
    string DocumentNumber,
    DateTime MovementDate,
    LocationType LocationType,
    Guid LocationId,
    string? Notes,
    DateTime CreatedAt,
    string CreatedBy,
    List<InventoryMovementLineDto>? Lines);

public record InventoryMovementLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    Guid? LotId,
    string? LotNumber,
    decimal Quantity,
    decimal UnitCost,
    decimal TotalCost);

public class CreateMovementRequest
{
    public InventoryDocumentType DocumentType { get; set; }
    public Guid DocumentId { get; set; }
    public string DocumentNumber { get; set; } = string.Empty;
    public DateTime? MovementDate { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public string? Notes { get; set; }
    public List<CreateMovementLineRequest> Lines { get; set; } = [];
}

public class CreateMovementLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? LotId { get; set; }
    public string? LotNumber { get; set; }
    public DateTime? LotExpiryDate { get; set; }
    public decimal Quantity { get; set; }
    public Guid? UnitId { get; set; }
    public decimal UnitCost { get; set; }
}

// ── Cost History ──
public record CostHistoryDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    CostingMethod CostingMethod,
    decimal QuantityBefore,
    decimal QuantityAfter,
    decimal CostBefore,
    decimal CostAfter,
    decimal UnitCost,
    DateTime TransactionDate);

// ── Lot ──
public record InventoryLotDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    string LotNumber,
    DateTime? ExpiryDate,
    DateTime? ManufactureDate,
    LotStatus Status,
    string? Notes);

public class UpdateLotStatusRequest
{
    public LotStatus Status { get; set; }
}

// ── Transit ──
public record InventoryTransitDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    decimal Quantity,
    LocationType SourceLocationType,
    Guid SourceLocationId,
    LocationType DestLocationType,
    Guid DestLocationId,
    DateTime ShipmentDate,
    DateTime? ExpectedArrivalDate,
    TransitStatus Status);

public record TransitSummaryDto(
    LocationType DestLocationType,
    Guid DestLocationId,
    string? LocationName,
    int ItemCount,
    decimal TotalQuantity);

// ── Internal Transfer ──
public record InternalTransferDto(
    Guid Id,
    string TransferNumber,
    Guid WarehouseId,
    Guid FromLocationId,
    string? FromLocationCode,
    Guid ToLocationId,
    string? ToLocationCode,
    InternalTransferStatus Status,
    DateTime? TransferDate,
    string? Notes,
    List<InternalTransferLineDto>? Lines);

public record InternalTransferLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    Guid? LotId,
    decimal Quantity);

public class CreateInternalTransferRequest
{
    public Guid WarehouseId { get; set; }
    public Guid FromLocationId { get; set; }
    public Guid ToLocationId { get; set; }
    public string? Notes { get; set; }
    public List<CreateInternalTransferLineRequest> Lines { get; set; } = [];
}

public class CreateInternalTransferLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? LotId { get; set; }
    public decimal Quantity { get; set; }
}

// ── Consignment ──
public record ConsignmentStockDto(
    Guid Id,
    Guid SupplierId,
    string? SupplierName,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    LocationType LocationType,
    Guid LocationId,
    decimal Quantity,
    decimal AgreedPrice,
    DateTime ReceivedDate,
    ConsignmentStatus Status);

public class CreateConsignmentRequest
{
    public Guid SupplierId { get; set; }
    public Guid ProductId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public decimal Quantity { get; set; }
    public decimal AgreedPrice { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? Notes { get; set; }
}

public class ConsignmentReturnRequest
{
    public decimal Quantity { get; set; }
    public string? Notes { get; set; }
}

public record ConsignmentMovementDto(
    Guid Id,
    ConsignmentMovementType MovementType,
    decimal Quantity,
    DateTime MovementDate,
    string? Notes);

// ── Reservation ──
public record InventoryReservationDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    Guid? ProductVariantId,
    LocationType LocationType,
    Guid LocationId,
    decimal Quantity,
    ReservationType ReservationType,
    Guid ReferenceDocumentId,
    DateTime? ExpiresAt,
    ReservationStatus Status);

public class CreateReservationRequest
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
}

// ── Alert ──
public record StockAlertDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    LocationType LocationType,
    Guid LocationId,
    AlertType AlertType,
    AlertSeverity Severity,
    string Message,
    bool IsRead,
    bool IsResolved,
    DateTime CreatedAt);

public record AlertSummaryDto(
    AlertType AlertType,
    AlertSeverity Severity,
    int Count);

// ── Reorder Suggestion ──
public record ReorderSuggestionDto(
    Guid Id,
    Guid ProductId,
    string? ProductCode,
    string? ProductName,
    LocationType LocationType,
    Guid LocationId,
    decimal CurrentQuantity,
    decimal ReorderPoint,
    decimal SuggestedQuantity,
    Guid? PreferredSupplierId,
    string? SupplierName,
    int EstimatedLeadTimeDays,
    ReorderStatus Status);

public class ConvertSuggestionsRequest
{
    public List<Guid> SuggestionIds { get; set; } = [];
    public string TargetDocumentType { get; set; } = string.Empty; // PurchaseRequest or StoreRequisition
}

// ── Opening Stock ──
public class OpeningStockRequest
{
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public List<OpeningStockLineRequest> Lines { get; set; } = [];
}

public class OpeningStockLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitCost { get; set; }
    public string? LotNumber { get; set; }
    public DateTime? LotExpiryDate { get; set; }
}

// ── Filter Requests ──
public class BalanceFilterRequest : ERP.Application.Common.PagedRequest
{
    public LocationType? LocationType { get; set; }
    public Guid? LocationId { get; set; }
    public Guid? ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public bool? HasStock { get; set; }
}

public class MovementFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? ProductId { get; set; }
    public Guid? LocationId { get; set; }
    public InventoryDocumentType? DocumentType { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
}

public class LotFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? ProductId { get; set; }
    public LotStatus? Status { get; set; }
    public DateTime? ExpiringBefore { get; set; }
}

public class TransitFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? DestLocationId { get; set; }
    public TransitStatus? Status { get; set; }
}

public class AlertFilterRequest : ERP.Application.Common.PagedRequest
{
    public AlertType? AlertType { get; set; }
    public AlertSeverity? Severity { get; set; }
    public bool? IsRead { get; set; }
    public bool? IsResolved { get; set; }
}

public class ReorderFilterRequest : ERP.Application.Common.PagedRequest
{
    public ReorderStatus? Status { get; set; }
    public Guid? LocationId { get; set; }
}

public class ConsignmentFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? SupplierId { get; set; }
    public Guid? ProductId { get; set; }
    public ConsignmentStatus? Status { get; set; }
}

public class ReservationFilterRequest : ERP.Application.Common.PagedRequest
{
    public ReservationStatus? Status { get; set; }
    public Guid? ProductId { get; set; }
}

public class CostHistoryFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? ProductId { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
}

public class ValuationFilterRequest
{
    public LocationType? LocationType { get; set; }
    public Guid? LocationId { get; set; }
    public Guid? CategoryId { get; set; }
}

public class InternalTransferFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? WarehouseId { get; set; }
    public InternalTransferStatus? Status { get; set; }
}
