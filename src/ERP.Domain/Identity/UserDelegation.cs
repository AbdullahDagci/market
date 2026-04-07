using ERP.Domain.Common;

namespace ERP.Domain.Identity;

public class UserDelegation : BaseEntity
{
    public Guid DelegatorUserId { get; set; }
    public Guid DelegateUserId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
    public DelegationStatus Status { get; set; } = DelegationStatus.Active;
    public DateTime? RevokedAt { get; set; }
    public string? RevokedBy { get; set; }

    // Navigation
    public User DelegatorUser { get; set; } = null!;
    public User DelegateUser { get; set; } = null!;
    public ICollection<UserDelegationRole> DelegationRoles { get; set; } = [];
}
