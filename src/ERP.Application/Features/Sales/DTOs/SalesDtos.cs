using ERP.Domain.Catalog.Enums;
using ERP.Domain.Sales.Enums;

namespace ERP.Application.Features.Sales.DTOs;

// ── Cash Session ──

public record CashSessionDto(
    Guid Id,
    Guid StoreId,
    Guid RegisterId,
    string OpenedBy,
    DateTime OpenedAt,
    string? ClosedBy,
    DateTime? ClosedAt,
    decimal OpeningBalance,
    decimal ClosingBalance,
    decimal ExpectedBalance,
    decimal Difference,
    CashSessionStatus Status,
    string? Notes);

public class OpenCashSessionRequest
{
    public Guid StoreId { get; set; }
    public Guid RegisterId { get; set; }
    public decimal OpeningBalance { get; set; }
    public string? Notes { get; set; }
}

public class CloseCashSessionRequest
{
    public decimal ClosingBalance { get; set; }
    public string? Notes { get; set; }
}

// ── Sale ──

public record SaleDto(
    Guid Id,
    string SaleNumber,
    Guid StoreId,
    Guid RegisterId,
    Guid CashSessionId,
    Guid? CustomerId,
    DateTime SaleDate,
    SaleStatus Status,
    decimal SubTotal,
    decimal TaxTotal,
    decimal DiscountTotal,
    decimal GrandTotal,
    decimal CostTotal,
    string SoldBy,
    DateTime? CompletedAt,
    string? StoreName,
    string? CustomerName,
    List<SaleItemDto>? Items,
    List<PaymentDto>? Payments);

public record SaleListDto(
    Guid Id,
    string SaleNumber,
    DateTime SaleDate,
    SaleStatus Status,
    decimal GrandTotal,
    string SoldBy,
    DateTime? CompletedAt,
    string? StoreName,
    string? CustomerName,
    int ItemCount,
    string? PaymentMethod);

public record SaleItemDto(
    Guid Id,
    Guid ProductId,
    Guid? ProductVariantId,
    string ProductName,
    string? VariantName,
    string? Barcode,
    ProductType ProductType,
    decimal Quantity,
    decimal UnitPrice,
    decimal UnitCost,
    decimal DiscountAmount,
    decimal TaxRate,
    decimal TaxAmount,
    decimal LineTotal,
    decimal LineCost,
    Guid? LotId,
    bool IsWeighted,
    decimal? Weight,
    List<SaleItemBundleDetailDto>? BundleDetails);

public record SaleItemBundleDetailDto(
    Guid Id,
    Guid ComponentProductId,
    Guid? ComponentVariantId,
    decimal ComponentQuantity,
    decimal ComponentUnitCost);

public record PaymentDto(
    Guid Id,
    PaymentMethod PaymentMethod,
    decimal Amount,
    string? Reference,
    Guid? CardId);

// ── Sale Requests ──

public class CreateSaleRequest
{
    public Guid StoreId { get; set; }
    public Guid RegisterId { get; set; }
    public Guid CashSessionId { get; set; }
    public Guid? CustomerId { get; set; }
}

public class AddSaleItemRequest
{
    public string? Barcode { get; set; }
    public Guid? ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal Quantity { get; set; } = 1;
    public decimal? Weight { get; set; }
    public decimal DiscountAmount { get; set; }
}

public class UpdateSaleItemRequest
{
    public decimal Quantity { get; set; }
    public decimal DiscountAmount { get; set; }
}

public class CompleteSaleRequest
{
    public List<PaymentLineRequest> Payments { get; set; } = [];
}

public class PaymentLineRequest
{
    public PaymentMethod PaymentMethod { get; set; }
    public decimal Amount { get; set; }
    public string? Reference { get; set; }
    public Guid? CardId { get; set; }
}

// ── Sale Return ──

public record SaleReturnDto(
    Guid Id,
    string ReturnNumber,
    Guid OriginalSaleId,
    string? OriginalSaleNumber,
    Guid StoreId,
    DateTime ReturnDate,
    string? ReturnReason,
    decimal SubTotal,
    decimal DiscountTotal,
    decimal TaxTotal,
    decimal GrandTotal,
    string ReturnedBy,
    SaleReturnStatus Status,
    List<SaleReturnItemDto>? Items);

public record SaleReturnItemDto(
    Guid Id,
    Guid OriginalSaleItemId,
    Guid ProductId,
    Guid? ProductVariantId,
    decimal Quantity,
    decimal UnitPrice,
    decimal LineTotal);

public class CreateSaleReturnRequest
{
    public Guid OriginalSaleId { get; set; }
    public Guid StoreId { get; set; }
    public Guid RegisterId { get; set; }
    public Guid CashSessionId { get; set; }
    public string? ReturnReason { get; set; }
    public List<SaleReturnItemLine> Items { get; set; } = [];
}

public class SaleReturnItemLine
{
    public Guid OriginalSaleItemId { get; set; }
    public decimal Quantity { get; set; }
}

// ── POS Lookup ──

public record ProductLookupResult(
    Guid ProductId,
    Guid? ProductVariantId,
    string ProductName,
    string? VariantName,
    string? Barcode,
    ProductType ProductType,
    decimal UnitPrice,
    decimal? TaxRate,
    bool IsWeighted,
    decimal? ParsedWeight,
    decimal? LineTotal,
    List<BundleComponentInfo>? BundleComponents);

public record BundleComponentInfo(
    Guid ComponentProductId,
    Guid? ComponentVariantId,
    string ComponentProductName,
    decimal Quantity,
    decimal AvailableStock);

public record QuickProductDto(
    Guid Id,
    string Name,
    string? Barcode,
    decimal UnitPrice,
    decimal TaxRate,
    string? UnitName,
    Guid? CategoryId,
    string? ImageUrl);

// ── Receipt ──

public record ReceiptDto(
    string SaleNumber,
    DateTime SaleDate,
    string StoreName,
    string CashierName,
    List<ReceiptItemDto> Items,
    decimal SubTotal,
    decimal TaxTotal,
    decimal DiscountTotal,
    decimal GrandTotal,
    List<ReceiptPaymentDto> Payments,
    string? FiscalReceiptNumber);

public record ReceiptItemDto(
    string ProductName,
    decimal Quantity,
    decimal UnitPrice,
    decimal LineTotal);

public record ReceiptPaymentDto(
    string PaymentMethod,
    decimal Amount);

// ── Paged Filter ──

public class SaleFilterRequest
{
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public Guid? StoreId { get; set; }
    public SaleStatus? Status { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
    public string? Search { get; set; }
}
