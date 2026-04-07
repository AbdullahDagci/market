namespace ERP.Domain.Identity;

public class UserDelegationRole
{
    public Guid UserDelegationId { get; set; }
    public Guid RoleId { get; set; }

    // Navigation
    public UserDelegation UserDelegation { get; set; } = null!;
    public Role Role { get; set; } = null!;
}
