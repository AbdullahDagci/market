using ERP.Domain.Features.Procurement.Enums;

namespace ERP.Application.Features.Procurement.DTOs;

// ── Purchase Request ──

public record PurchaseRequestDto(
    Guid Id,
    string RequestNumber,
    string? RequestedBy,
    string? DepartmentOrStore,
    DateTime RequestDate,
    PurchaseRequestStatus Status,
    PurchaseRequestPriority Priority,
    string? Notes,
    string? ApprovedBy,
    DateTime? ApprovedAt,
    string? RejectionReason,
    DateTime CreatedAt,
    List<PurchaseRequestLineDto>? Lines);

public record PurchaseRequestLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductName,
    Guid? ProductVariantId,
    Guid? UnitId,
    string? UnitName,
    decimal RequestedQuantity,
    string? Notes);

public class CreatePurchaseRequestRequest
{
    public string? RequestedBy { get; set; }
    public string? DepartmentOrStore { get; set; }
    public PurchaseRequestPriority Priority { get; set; } = PurchaseRequestPriority.Normal;
    public string? Notes { get; set; }
    public List<CreatePurchaseRequestLineRequest> Lines { get; set; } = [];
}

public class CreatePurchaseRequestLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public string? Notes { get; set; }
}

public class UpdatePurchaseRequestRequest
{
    public string? RequestedBy { get; set; }
    public string? DepartmentOrStore { get; set; }
    public PurchaseRequestPriority Priority { get; set; }
    public string? Notes { get; set; }
    public List<CreatePurchaseRequestLineRequest> Lines { get; set; } = [];
}

public class RejectPurchaseRequestRequest
{
    public string? RejectionReason { get; set; }
}

// ── RFQ ──

public record RfqDto(
    Guid Id,
    string RfqNumber,
    Guid? PurchaseRequestId,
    string? Title,
    string? Description,
    DateTime? SubmissionDeadline,
    RfqStatus Status,
    string? CreatedByUser,
    DateTime CreatedAt,
    List<RfqLineDto>? Lines,
    List<RfqSupplierDto>? Suppliers);

public record RfqLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductName,
    Guid? ProductVariantId,
    Guid? UnitId,
    string? UnitName,
    decimal Quantity,
    string? Specifications);

public record RfqSupplierDto(
    Guid Id,
    Guid SupplierId,
    string? SupplierName,
    DateTime? SentAt,
    RfqSupplierResponseStatus ResponseStatus,
    QuotationResponseDto? QuotationResponse);

public class CreateRfqRequest
{
    public Guid? PurchaseRequestId { get; set; }
    public string? Title { get; set; }
    public string? Description { get; set; }
    public DateTime? SubmissionDeadline { get; set; }
    public List<CreateRfqLineRequest> Lines { get; set; } = [];
    public List<Guid> SupplierIds { get; set; } = [];
}

public class CreateRfqLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal Quantity { get; set; }
    public string? Specifications { get; set; }
}

public class UpdateRfqRequest
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public DateTime? SubmissionDeadline { get; set; }
    public List<CreateRfqLineRequest> Lines { get; set; } = [];
    public List<Guid> SupplierIds { get; set; } = [];
}

// ── Quotation Response ──

public record QuotationResponseDto(
    Guid Id,
    Guid RfqSupplierId,
    DateTime ResponseDate,
    DateTime? ValidUntil,
    int? DeliveryDays,
    int? PaymentTermDays,
    string? Currency,
    string? Notes,
    decimal TotalAmount,
    List<QuotationResponseLineDto>? Lines);

public record QuotationResponseLineDto(
    Guid Id,
    Guid RfqLineId,
    Guid ProductId,
    string? ProductName,
    decimal UnitPrice,
    decimal Quantity,
    decimal LineTotal,
    string? Notes);

public class CreateQuotationResponseRequest
{
    public DateTime? ValidUntil { get; set; }
    public int? DeliveryDays { get; set; }
    public int? PaymentTermDays { get; set; }
    public string? Currency { get; set; }
    public string? Notes { get; set; }
    public List<CreateQuotationResponseLineRequest> Lines { get; set; } = [];
}

public class CreateQuotationResponseLineRequest
{
    public Guid RfqLineId { get; set; }
    public Guid ProductId { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Quantity { get; set; }
    public string? Notes { get; set; }
}

// ── Quotation Comparison ──

public record QuotationComparisonDto(
    Guid RfqLineId,
    Guid ProductId,
    string? ProductName,
    decimal RequestedQuantity,
    List<SupplierQuoteDto> SupplierQuotes);

public record SupplierQuoteDto(
    Guid QuotationResponseLineId,
    Guid SupplierId,
    string? SupplierName,
    decimal UnitPrice,
    decimal Quantity,
    decimal LineTotal,
    int? DeliveryDays,
    int? PaymentTermDays,
    bool IsCheapest);

// ── Quotation Evaluation ──

public record QuotationEvaluationDto(
    Guid Id,
    Guid RequestForQuotationId,
    string? EvaluatedBy,
    DateTime EvaluatedAt,
    string? Notes,
    List<QuotationEvaluationLineDto>? Lines);

public record QuotationEvaluationLineDto(
    Guid Id,
    Guid RfqLineId,
    string? ProductName,
    Guid SelectedQuotationResponseLineId,
    string? SelectedSupplierName,
    decimal SelectedUnitPrice,
    SelectionReason SelectionReason,
    string? SelectionNotes);

public class CreateQuotationEvaluationRequest
{
    public string? Notes { get; set; }
    public List<CreateQuotationEvaluationLineRequest> Lines { get; set; } = [];
}

public class CreateQuotationEvaluationLineRequest
{
    public Guid RfqLineId { get; set; }
    public Guid SelectedQuotationResponseLineId { get; set; }
    public SelectionReason SelectionReason { get; set; }
    public string? SelectionNotes { get; set; }
}

// ── Purchase Contract ──

public record PurchaseContractDto(
    Guid Id,
    string ContractNumber,
    Guid SupplierId,
    string? SupplierName,
    string? Title,
    DateTime StartDate,
    DateTime EndDate,
    PurchaseContractStatus Status,
    int? PaymentTermDays,
    string? Notes,
    string? SignedBy,
    DateTime? SignedAt,
    bool AutoRenew,
    int? RenewalTermMonths,
    DateTime CreatedAt,
    List<PurchaseContractLineDto>? Lines);

public record PurchaseContractLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductName,
    Guid? ProductVariantId,
    Guid? UnitId,
    string? UnitName,
    decimal AgreedPrice,
    decimal? MinQuantity,
    decimal? MaxQuantity,
    string? Notes);

public class CreatePurchaseContractRequest
{
    public Guid SupplierId { get; set; }
    public string? Title { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int? PaymentTermDays { get; set; }
    public string? Notes { get; set; }
    public bool AutoRenew { get; set; }
    public int? RenewalTermMonths { get; set; }
    public List<CreatePurchaseContractLineRequest> Lines { get; set; } = [];
}

public class CreatePurchaseContractLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal AgreedPrice { get; set; }
    public decimal? MinQuantity { get; set; }
    public decimal? MaxQuantity { get; set; }
    public string? Notes { get; set; }
}

public class UpdatePurchaseContractRequest
{
    public string? Title { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int? PaymentTermDays { get; set; }
    public string? Notes { get; set; }
    public bool AutoRenew { get; set; }
    public int? RenewalTermMonths { get; set; }
    public List<CreatePurchaseContractLineRequest> Lines { get; set; } = [];
}

public record ContractLookupDto(Guid Id, string ContractNumber, string? SupplierName);
public record ContractLineLookupDto(Guid Id, string? ProductName, decimal AgreedPrice);

// ── Purchase Order ──

public record PurchaseOrderDto(
    Guid Id,
    string OrderNumber,
    Guid SupplierId,
    string? SupplierName,
    Guid WarehouseId,
    string? WarehouseName,
    PurchaseOrderStatus Status,
    DateTime OrderDate,
    DateTime? ExpectedDeliveryDate,
    string? Notes,
    decimal TotalAmount,
    PriceSource PriceSource,
    Guid? QuotationResponseId,
    Guid? PurchaseContractId,
    string? PriceSourceReference,
    Guid? PurchaseRequestId,
    string? ApprovedBy,
    DateTime? ApprovedAt,
    DateTime CreatedAt,
    List<PurchaseOrderLineDto>? Lines);

public record PurchaseOrderLineDto(
    Guid Id,
    Guid ProductId,
    string? ProductName,
    Guid? ProductVariantId,
    Guid? UnitId,
    string? UnitName,
    decimal OrderedQuantity,
    decimal UnitPrice,
    decimal ReceivedQuantity,
    decimal LineTotal,
    Guid? QuotationResponseLineId,
    Guid? PurchaseContractLineId);

public class CreatePurchaseOrderRequest
{
    public Guid SupplierId { get; set; }
    public Guid WarehouseId { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public string? Notes { get; set; }
    public PriceSource PriceSource { get; set; } = PriceSource.Manual;
    public Guid? QuotationResponseId { get; set; }
    public Guid? PurchaseContractId { get; set; }
    public Guid? PurchaseRequestId { get; set; }
    public List<CreatePurchaseOrderLineRequest> Lines { get; set; } = [];
}

public class CreatePurchaseOrderLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal OrderedQuantity { get; set; }
    public decimal UnitPrice { get; set; }
    public Guid? QuotationResponseLineId { get; set; }
    public Guid? PurchaseContractLineId { get; set; }
}

public class UpdatePurchaseOrderRequest
{
    public Guid SupplierId { get; set; }
    public Guid WarehouseId { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public string? Notes { get; set; }
    public List<CreatePurchaseOrderLineRequest> Lines { get; set; } = [];
}

public class CancelPurchaseOrderRequest
{
    public string? CancelReason { get; set; }
}

public record PurchaseOrderLookupDto(Guid Id, string OrderNumber, string? SupplierName, PurchaseOrderStatus Status);

// ── Goods Receipt ──

public record GoodsReceiptDto(
    Guid Id,
    string GrNumber,
    Guid PurchaseOrderId,
    string? PurchaseOrderNumber,
    Guid WarehouseId,
    Guid? WarehouseLocationId,
    DateTime ReceiptDate,
    string? ReceivedBy,
    string? Notes,
    DateTime CreatedAt,
    List<GoodsReceiptLineDto>? Lines);

public record GoodsReceiptLineDto(
    Guid Id,
    Guid PurchaseOrderLineId,
    Guid ProductId,
    string? ProductName,
    Guid? ProductVariantId,
    decimal ReceivedQuantity,
    Guid? UnitId,
    decimal UnitPrice,
    string? LotNumber,
    DateTime? ExpiryDate);

public class CreateGoodsReceiptRequest
{
    public Guid? WarehouseLocationId { get; set; }
    public string? Notes { get; set; }
    public List<CreateGoodsReceiptLineRequest> Lines { get; set; } = [];
    public SupplierInvoiceReferenceRequest? InvoiceReference { get; set; }
}

public class CreateGoodsReceiptLineRequest
{
    public Guid PurchaseOrderLineId { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public string? LotNumber { get; set; }
    public DateTime? ExpiryDate { get; set; }
}

public class SupplierInvoiceReferenceRequest
{
    public string? InvoiceNumber { get; set; }
    public DateTime? InvoiceDate { get; set; }
    public decimal? InvoiceAmount { get; set; }
}

// ── Filter Requests ──

public class PurchaseRequestFilterRequest : ERP.Application.Common.PagedRequest
{
    public PurchaseRequestStatus? Status { get; set; }
    public PurchaseRequestPriority? Priority { get; set; }
}

public class RfqFilterRequest : ERP.Application.Common.PagedRequest
{
    public RfqStatus? Status { get; set; }
}

public class PurchaseContractFilterRequest : ERP.Application.Common.PagedRequest
{
    public PurchaseContractStatus? Status { get; set; }
    public Guid? SupplierId { get; set; }
}

public class PurchaseOrderFilterRequest : ERP.Application.Common.PagedRequest
{
    public PurchaseOrderStatus? Status { get; set; }
    public PriceSource? PriceSource { get; set; }
    public Guid? SupplierId { get; set; }
}

public class GoodsReceiptFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? PurchaseOrderId { get; set; }
}
