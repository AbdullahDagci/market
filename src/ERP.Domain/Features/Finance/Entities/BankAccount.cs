using ERP.Domain.Common;

namespace ERP.Domain.Features.Finance.Entities;

public class BankAccount : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string BankName { get; set; } = string.Empty;
    public string? AccountNumber { get; set; }
    public string? IBAN { get; set; }
    public string? Currency { get; set; } = "TRY";
    public decimal Balance { get; set; }
    public bool IsActive { get; set; } = true;

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    // Navigation
    public ICollection<BankTransaction> Transactions { get; set; } = [];
}
