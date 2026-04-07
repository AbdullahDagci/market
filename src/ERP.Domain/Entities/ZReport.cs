using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class ZReport : BaseEntity
{
    public Guid OkcDeviceId { get; set; }
    public int ReportNumber { get; set; }
    public DateTime ReportDate { get; set; }
    public decimal TotalSales { get; set; }
    public decimal TotalReturns { get; set; }
    public decimal TotalVat { get; set; }
    public decimal CashTotal { get; set; }
    public decimal CardTotal { get; set; }

    public OkcDevice OkcDevice { get; set; } = null!;
}
