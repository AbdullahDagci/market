namespace ERP.Application.Features.Reporting.DTOs;

public record KpiCardDto(string Title, decimal Value, decimal? PreviousValue, decimal? ChangePercent, string? Unit);
public record SalesTrendDto(DateTime Date, decimal TotalSales, int TransactionCount);
public record HourlySalesDto(int Hour, decimal TotalSales, int TransactionCount);
public record PaymentDistributionDto(string PaymentMethod, decimal Amount, int Count, decimal Percentage);
public record CategorySalesDto(string CategoryName, decimal TotalSales, decimal Percentage);
public record RecentSaleDto(Guid Id, string SaleNumber, DateTime SaleDate, decimal GrandTotal, string StoreName, string SoldBy);
public record CriticalAlertDto(string AlertType, string Message, string Severity, string? ReferenceType, Guid? ReferenceId);

public record DashboardFilterRequest
{
    public Guid? StoreId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
