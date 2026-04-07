namespace ERP.Domain.Identity;

public class UserStoreScope
{
    public Guid UserId { get; set; }
    public Guid StoreId { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
