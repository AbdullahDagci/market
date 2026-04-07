using ERP.Domain.Common;
using ERP.Domain.Entities;
using ERP.Domain.Sales.Enums;

namespace ERP.Domain.Sales.Entities;

public class Sale : BaseEntity
{
    public string SaleNumber { get; set; } = string.Empty;
    public Guid StoreId { get; set; }
    public Guid RegisterId { get; set; }
    public Guid CashSessionId { get; set; }
    public Guid? CustomerId { get; set; }
    public DateTime SaleDate { get; set; }
    public SaleStatus Status { get; set; } = SaleStatus.Draft;
    public decimal SubTotal { get; set; }
    public decimal TaxTotal { get; set; }
    public decimal DiscountTotal { get; set; }
    public decimal GrandTotal { get; set; }
    public decimal CostTotal { get; set; }
    public string SoldBy { get; set; } = string.Empty;
    public DateTime? CompletedAt { get; set; }

    // Navigation
    public Store Store { get; set; } = null!;
    public StoreCashRegister Register { get; set; } = null!;
    public CashSession CashSession { get; set; } = null!;
    public Customer? Customer { get; set; }
    public ICollection<SaleItem> Items { get; set; } = [];
    public ICollection<Payment> Payments { get; set; } = [];
    public ICollection<SaleReturn> Returns { get; set; } = [];
    public ICollection<FiscalReceipt> FiscalReceipts { get; set; } = [];
}
