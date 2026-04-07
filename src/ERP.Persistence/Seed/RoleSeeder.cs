using ERP.Domain.Identity;

namespace ERP.Persistence.Seed;

public static class RoleSeeder
{
    public static readonly Guid AdminRoleId = new("10000000-0000-0000-0000-000000000001");
    public static readonly Guid WarehouseManagerRoleId = new("10000000-0000-0000-0000-000000000002");
    public static readonly Guid StoreManagerRoleId = new("10000000-0000-0000-0000-000000000003");
    public static readonly Guid CashierRoleId = new("10000000-0000-0000-0000-000000000004");

    public static List<Role> GetRoles()
    {
        return
        [
            new Role
            {
                Id = AdminRoleId,
                Name = "Admin",
                Description = "Full system access",
                IsSystem = true
            },
            new Role
            {
                Id = WarehouseManagerRoleId,
                Name = "WarehouseManager",
                Description = "Warehouse operations management",
                IsSystem = true
            },
            new Role
            {
                Id = StoreManagerRoleId,
                Name = "StoreManager",
                Description = "Store operations management",
                IsSystem = true
            },
            new Role
            {
                Id = CashierRoleId,
                Name = "Cashier",
                Description = "POS and sales operations",
                IsSystem = true
            }
        ];
    }

    public static List<RolePermission> GetRolePermissions()
    {
        var allPermissions = PermissionSeeder.GetPermissions();
        var result = new List<RolePermission>();

        // Admin gets all permissions
        foreach (var p in allPermissions)
            result.Add(new RolePermission { RoleId = AdminRoleId, PermissionId = p.Id });

        // WarehouseManager
        var warehousePermCodes = new[]
        {
            "inventory.stock.read", "inventory.stock.adjust", "inventory.stock.transfer", "inventory.stock.count",
            "inventory.lot.read", "inventory.lot.manage",
            "procurement.receiving.create", "procurement.receiving.read",
            "procurement.po.read", "procurement.request.read",
            "catalog.product.read", "catalog.category.read", "catalog.brand.read",
            "warehouse.read", "store.read",
            "supplier.read",
            "reporting.inventory.read"
        };
        foreach (var code in warehousePermCodes)
        {
            var perm = allPermissions.FirstOrDefault(p => p.Code == code);
            if (perm != null)
                result.Add(new RolePermission { RoleId = WarehouseManagerRoleId, PermissionId = perm.Id });
        }

        // StoreManager
        var storePermCodes = new[]
        {
            "sales.order.create", "sales.order.read", "sales.order.cancel", "sales.order.return",
            "sales.pos.open", "sales.pos.close", "sales.pos.operate", "sales.discount.apply",
            "inventory.stock.read", "inventory.stock.count",
            "catalog.product.read", "catalog.category.read", "catalog.brand.read",
            "customer.create", "customer.read", "customer.update",
            "pricing.pricelist.read", "pricing.campaign.read",
            "store.read",
            "reporting.sales.read"
        };
        foreach (var code in storePermCodes)
        {
            var perm = allPermissions.FirstOrDefault(p => p.Code == code);
            if (perm != null)
                result.Add(new RolePermission { RoleId = StoreManagerRoleId, PermissionId = perm.Id });
        }

        // Cashier
        var cashierPermCodes = new[]
        {
            "sales.order.create", "sales.order.read", "sales.order.return",
            "sales.pos.operate",
            "catalog.product.read", "catalog.category.read",
            "customer.create", "customer.read",
            "pricing.pricelist.read",
            "store.read"
        };
        foreach (var code in cashierPermCodes)
        {
            var perm = allPermissions.FirstOrDefault(p => p.Code == code);
            if (perm != null)
                result.Add(new RolePermission { RoleId = CashierRoleId, PermissionId = perm.Id });
        }

        return result;
    }
}
