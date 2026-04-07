using ERP.Domain.Common;
using ERP.Domain.Entities;
using ERP.Domain.Sales.Enums;

namespace ERP.Domain.Sales.Entities;

public class CashSession : BaseEntity
{
    public Guid StoreId { get; set; }
    public Guid RegisterId { get; set; }
    public string OpenedBy { get; set; } = string.Empty;
    public DateTime OpenedAt { get; set; }
    public string? ClosedBy { get; set; }
    public DateTime? ClosedAt { get; set; }
    public decimal OpeningBalance { get; set; }
    public decimal ClosingBalance { get; set; }
    public decimal ExpectedBalance { get; set; }
    public decimal Difference { get; set; }
    public CashSessionStatus Status { get; set; } = CashSessionStatus.Open;
    public string? Notes { get; set; }

    // Navigation
    public Store Store { get; set; } = null!;
    public StoreCashRegister Register { get; set; } = null!;
    public ICollection<Sale> Sales { get; set; } = [];
}
