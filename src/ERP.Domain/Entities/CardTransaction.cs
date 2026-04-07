using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities;

public class CardTransaction : BaseEntity
{
    public Guid CardId { get; set; }
    public CardTransactionType TransactionType { get; set; }
    public decimal Amount { get; set; }
    public string? ReferenceType { get; set; }
    public Guid? ReferenceId { get; set; }
    public decimal BalanceBefore { get; set; }
    public decimal BalanceAfter { get; set; }

    public CustomerCard Card { get; set; } = null!;
}
