using ERP.Domain.Common;
using ERP.Domain.Sales.Enums;

namespace ERP.Domain.Sales.Entities;

public class SaleReturn : BaseEntity
{
    public string ReturnNumber { get; set; } = string.Empty;
    public Guid OriginalSaleId { get; set; }
    public Guid StoreId { get; set; }
    public Guid RegisterId { get; set; }
    public Guid CashSessionId { get; set; }
    public DateTime ReturnDate { get; set; }
    public string? ReturnReason { get; set; }
    public decimal SubTotal { get; set; }
    public decimal DiscountTotal { get; set; }
    public decimal TaxTotal { get; set; }
    public decimal GrandTotal { get; set; }
    public string ReturnedBy { get; set; } = string.Empty;
    public SaleReturnStatus Status { get; set; } = SaleReturnStatus.Draft;

    // Navigation
    public Sale OriginalSale { get; set; } = null!;
    public ICollection<SaleReturnItem> Items { get; set; } = [];
    public ICollection<FiscalReceipt> FiscalReceipts { get; set; } = [];
}
