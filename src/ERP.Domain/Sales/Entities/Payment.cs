using ERP.Domain.Common;
using ERP.Domain.Sales.Enums;

namespace ERP.Domain.Sales.Entities;

public class Payment : BaseEntity
{
    public Guid SaleId { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public decimal Amount { get; set; }
    public string? Reference { get; set; }
    public Guid? CardId { get; set; }

    // Navigation
    public Sale Sale { get; set; } = null!;
    public ICollection<PaymentTransaction> Transactions { get; set; } = [];
}
