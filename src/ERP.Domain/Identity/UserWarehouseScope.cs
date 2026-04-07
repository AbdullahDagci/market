namespace ERP.Domain.Identity;

public class UserWarehouseScope
{
    public Guid UserId { get; set; }
    public Guid WarehouseId { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
