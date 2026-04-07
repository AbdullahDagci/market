using ERP.Domain.Identity;
using ERP.Shared.Helpers;

namespace ERP.Persistence.Seed;

public static class AdminUserSeeder
{
    public static readonly Guid AdminUserId = new("20000000-0000-0000-0000-000000000001");

    public static User GetAdminUser()
    {
        return new User
        {
            Id = AdminUserId,
            Email = "admin@erp.com",
            PasswordHash = PasswordHasher.Hash("Admin123!"),
            FullName = "System Administrator",
            IsActive = true
        };
    }

    public static UserRole GetAdminUserRole()
    {
        return new UserRole
        {
            UserId = AdminUserId,
            RoleId = RoleSeeder.AdminRoleId
        };
    }
}
