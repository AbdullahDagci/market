namespace ERP.Application.Features.Reporting.DTOs;

public record StockStatusDto(Guid ProductId, string ProductName, string? CategoryName, Guid LocationId, string LocationName, decimal Quantity, decimal ReorderPoint, decimal MinStock, decimal MaxStock);
public record ValuationDto(Guid ProductId, string ProductName, decimal Quantity, decimal UnitCost, decimal TotalValue);
public record AbcAnalysisDto(Guid ProductId, string ProductName, string Category, decimal TotalSales, decimal CumulativePercent, string Classification);
public record CriticalStockDto(Guid ProductId, string ProductName, Guid LocationId, string LocationName, decimal CurrentQuantity, decimal ReorderPoint, decimal MinStock);
public record ExpiryReportDto(Guid ProductId, string ProductName, string? LotNumber, DateTime ExpiryDate, decimal Quantity, int DaysToExpiry);
public record DeadStockDto(Guid ProductId, string ProductName, decimal Quantity, decimal Value, DateTime? LastMovementDate, int DaysSinceLastMovement);

public record InventoryReportFilterRequest
{
    public Guid? LocationId { get; set; }
    public Guid? CategoryId { get; set; }
    public int? DaysThreshold { get; set; }
}

public record ProcurementSummaryDto(int TotalOrders, int PendingOrders, decimal TotalSpend, decimal AvgDeliveryDays);
public record SupplierPerformanceDto(Guid SupplierId, string SupplierName, int TotalOrders, int OnTimeDeliveries, decimal OnTimePercent, decimal AvgDeliveryDays, decimal TotalSpend);
public record SpendAnalysisDto(string Category, decimal TotalSpend, decimal Percentage);

public record ProcurementReportFilterRequest
{
    public Guid? SupplierId { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public record TransferSummaryDto(int TotalTransfers, int PendingTransfers, int CompletedTransfers, decimal TotalValue);
public record TransferDiscrepancyDto(Guid TransferId, string TransferNumber, Guid ProductId, string ProductName, decimal ShippedQty, decimal ReceivedQty, decimal Discrepancy);

public record TransferReportFilterRequest
{
    public Guid? FromLocationId { get; set; }
    public Guid? ToLocationId { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}
