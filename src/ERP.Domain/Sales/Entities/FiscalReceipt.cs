using ERP.Domain.Common;
using ERP.Domain.Sales.Enums;

namespace ERP.Domain.Sales.Entities;

public class FiscalReceipt : BaseEntity
{
    public Guid? SaleId { get; set; }
    public Guid? SaleReturnId { get; set; }
    public Guid FiscalDeviceId { get; set; }
    public FiscalReceiptType ReceiptType { get; set; }
    public string? FiscalReceiptNumber { get; set; }
    public string? ZReportNumber { get; set; }
    public DateTime FiscalDate { get; set; }
    public decimal TotalAmount { get; set; }
    public string? TaxBreakdown { get; set; } // JSON
    public string? RawResponse { get; set; } // JSON
    public FiscalReceiptStatus Status { get; set; } = FiscalReceiptStatus.Pending;
    public string? ErrorMessage { get; set; }

    // Navigation
    public Sale? Sale { get; set; }
    public SaleReturn? SaleReturn { get; set; }
}
