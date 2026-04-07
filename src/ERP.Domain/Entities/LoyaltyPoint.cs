using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities;

public class LoyaltyPoint : BaseEntity
{
    public Guid CustomerId { get; set; }
    public LoyaltyTransactionType TransactionType { get; set; }
    public int Points { get; set; }
    public string? ReferenceType { get; set; }
    public Guid? ReferenceId { get; set; }
    public DateTime? ExpiresAt { get; set; }

    public Customer Customer { get; set; } = null!;
}
