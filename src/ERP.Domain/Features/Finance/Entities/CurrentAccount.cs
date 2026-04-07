using ERP.Domain.Common;
using ERP.Domain.Features.Finance.Enums;

namespace ERP.Domain.Features.Finance.Entities;

public class CurrentAccount : BaseEntity, ISoftDeletable
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public AccountType AccountType { get; set; }
    public Guid? EntityId { get; set; }
    public decimal Balance { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Notes { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    // Navigation
    public ICollection<CurrentAccountTransaction> Transactions { get; set; } = [];
}
