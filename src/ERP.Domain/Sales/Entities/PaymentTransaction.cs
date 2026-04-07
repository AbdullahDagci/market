using ERP.Domain.Common;
using ERP.Domain.Sales.Enums;

namespace ERP.Domain.Sales.Entities;

public class PaymentTransaction : BaseEntity
{
    public Guid PaymentId { get; set; }
    public PaymentTransactionType TransactionType { get; set; }
    public decimal Amount { get; set; }
    public PaymentTransactionStatus Status { get; set; }
    public DateTime ProcessedAt { get; set; }

    // Navigation
    public Payment Payment { get; set; } = null!;
}
