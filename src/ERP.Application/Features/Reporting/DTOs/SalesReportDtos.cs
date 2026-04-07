namespace ERP.Application.Features.Reporting.DTOs;

public record DailySalesByStoreDto(Guid StoreId, string StoreName, DateTime Date, decimal TotalSales, int TransactionCount, decimal AvgBasket);
public record SalesByProductDto(Guid ProductId, string ProductName, decimal TotalQuantity, decimal TotalSales, decimal TotalCost, decimal Profit, decimal ProfitMargin);
public record SalesByCategoryDto(string CategoryName, decimal TotalSales, int TransactionCount, decimal Percentage);
public record CashierPerformanceDto(string CashierName, int TransactionCount, decimal TotalSales, decimal AvgBasket, decimal AvgTransactionTime);
public record PaymentMethodDistributionDto(string PaymentMethod, decimal TotalAmount, int Count, decimal Percentage);
public record HourlyDensityDto(int Hour, int DayOfWeek, decimal TotalSales, int TransactionCount);
public record ProfitabilityDto(Guid ProductId, string ProductName, decimal Revenue, decimal Cost, decimal Profit, decimal Margin);

public record SalesReportFilterRequest
{
    public Guid? StoreId { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
    public Guid? CategoryId { get; set; }
    public Guid? ProductId { get; set; }
    public int? Top { get; set; }
}
