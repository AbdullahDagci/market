using ERP.Domain.Common;
using ERP.Domain.Features.Finance.Enums;

namespace ERP.Domain.Features.Finance.Entities;

public class CurrentAccountTransaction : BaseEntity
{
    public Guid AccountId { get; set; }
    public TransactionType TransactionType { get; set; }
    public decimal Amount { get; set; }
    public string? DocumentType { get; set; }
    public Guid? DocumentId { get; set; }
    public string? Description { get; set; }
    public DateTime TransactionDate { get; set; }
    public decimal RunningBalance { get; set; }

    // Navigation
    public CurrentAccount Account { get; set; } = null!;
}
