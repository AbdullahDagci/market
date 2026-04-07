using ERP.Domain.Common;

namespace ERP.Domain.Sales.Entities;

public class FiscalZReport : BaseEntity
{
    public Guid FiscalDeviceId { get; set; }
    public string ZReportNumber { get; set; } = string.Empty;
    public DateTime ReportDate { get; set; }
    public decimal DailySalesTotal { get; set; }
    public decimal DailyReturnTotal { get; set; }
    public int DailySalesCount { get; set; }
    public int DailyReturnCount { get; set; }
    public string? TaxBreakdown { get; set; } // JSON
    public string? RawResponse { get; set; } // JSON
}
