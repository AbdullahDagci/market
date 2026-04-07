using ERP.Domain.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ERP.Persistence.Seed;

public static class IdentityDataSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();

        try
        {
            await db.Database.EnsureCreatedAsync();

            // Seed permissions
            if (!await db.Set<Permission>().AnyAsync())
            {
                var permissions = PermissionSeeder.GetPermissions();
                db.Set<Permission>().AddRange(permissions);
                await db.SaveChangesAsync();
                logger.LogInformation("Seeded {Count} permissions", permissions.Count);
            }

            // Seed roles
            if (!await db.Set<Role>().AnyAsync())
            {
                var roles = RoleSeeder.GetRoles();
                db.Set<Role>().AddRange(roles);
                await db.SaveChangesAsync();
                logger.LogInformation("Seeded {Count} roles", roles.Count);

                // Seed role permissions
                var rolePermissions = RoleSeeder.GetRolePermissions();
                db.Set<RolePermission>().AddRange(rolePermissions);
                await db.SaveChangesAsync();
                logger.LogInformation("Seeded {Count} role-permission assignments", rolePermissions.Count);
            }

            // Seed admin user
            if (!await db.Set<User>().AnyAsync())
            {
                var adminUser = AdminUserSeeder.GetAdminUser();
                db.Set<User>().Add(adminUser);
                await db.SaveChangesAsync();

                var adminUserRole = AdminUserSeeder.GetAdminUserRole();
                db.Set<UserRole>().Add(adminUserRole);
                await db.SaveChangesAsync();
                logger.LogInformation("Seeded admin user: admin@erp.com");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error seeding identity data");
        }
    }
}
