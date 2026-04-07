using ERP.Domain.Common;
using ERP.Domain.Features.Finance.Enums;

namespace ERP.Domain.Features.Finance.Entities;

public class BankTransaction : BaseEntity
{
    public Guid BankAccountId { get; set; }
    public BankTransactionType Type { get; set; }
    public decimal Amount { get; set; }
    public string? Description { get; set; }
    public string? DocumentRef { get; set; }
    public DateTime TransactionDate { get; set; }
    public decimal RunningBalance { get; set; }

    // Navigation
    public BankAccount BankAccount { get; set; } = null!;
}
