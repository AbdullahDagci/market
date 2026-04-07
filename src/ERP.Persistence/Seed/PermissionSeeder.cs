using ERP.Domain.Identity;

namespace ERP.Persistence.Seed;

public static class PermissionSeeder
{
    public static List<Permission> GetPermissions()
    {
        var permissions = new List<(string Code, string Name, string Module, string Description)>
        {
            // Identity
            ("identity.user.create", "Create User", "Identity", "Create new users"),
            ("identity.user.read", "View Users", "Identity", "View user list and details"),
            ("identity.user.update", "Update User", "Identity", "Update user information"),
            ("identity.user.delete", "Delete User", "Identity", "Delete users"),
            ("identity.user.activate", "Activate User", "Identity", "Activate/deactivate users"),
            ("identity.user.scopes", "Manage User Scopes", "Identity", "Manage user store/warehouse scopes"),
            ("identity.role.create", "Create Role", "Identity", "Create new roles"),
            ("identity.role.read", "View Roles", "Identity", "View role list and details"),
            ("identity.role.update", "Update Role", "Identity", "Update role information"),
            ("identity.role.delete", "Delete Role", "Identity", "Delete roles"),
            ("identity.role.permissions", "Assign Permissions", "Identity", "Assign permissions to roles"),
            ("identity.permission.read", "View Permissions", "Identity", "View permission list"),

            // Catalog
            ("catalog.product.create", "Create Product", "Catalog", "Create new products"),
            ("catalog.product.read", "View Products", "Catalog", "View product list and details"),
            ("catalog.product.update", "Update Product", "Catalog", "Update product information"),
            ("catalog.product.delete", "Delete Product", "Catalog", "Delete products"),
            ("catalog.category.create", "Create Category", "Catalog", "Create new categories"),
            ("catalog.category.read", "View Categories", "Catalog", "View category list"),
            ("catalog.category.update", "Update Category", "Catalog", "Update category information"),
            ("catalog.category.delete", "Delete Category", "Catalog", "Delete categories"),
            ("catalog.brand.create", "Create Brand", "Catalog", "Create new brands"),
            ("catalog.brand.read", "View Brands", "Catalog", "View brand list"),
            ("catalog.brand.update", "Update Brand", "Catalog", "Update brand information"),
            ("catalog.brand.delete", "Delete Brand", "Catalog", "Delete brands"),

            // Inventory
            ("inventory.stock.read", "View Stock", "Inventory", "View stock levels"),
            ("inventory.stock.adjust", "Adjust Stock", "Inventory", "Make stock adjustments"),
            ("inventory.stock.transfer", "Transfer Stock", "Inventory", "Transfer stock between locations"),
            ("inventory.stock.count", "Stock Count", "Inventory", "Perform stock counts"),
            ("inventory.lot.read", "View Lots", "Inventory", "View lot information"),
            ("inventory.lot.manage", "Manage Lots", "Inventory", "Manage lot tracking"),

            // Sales
            ("sales.order.create", "Create Sale", "Sales", "Create new sales"),
            ("sales.order.read", "View Sales", "Sales", "View sales history"),
            ("sales.order.cancel", "Cancel Sale", "Sales", "Cancel sales"),
            ("sales.order.return", "Process Return", "Sales", "Process sales returns"),
            ("sales.pos.open", "Open POS Session", "Sales", "Open POS cash session"),
            ("sales.pos.close", "Close POS Session", "Sales", "Close POS cash session"),
            ("sales.pos.operate", "Operate POS", "Sales", "Use POS terminal"),
            ("sales.discount.apply", "Apply Discount", "Sales", "Apply discounts to sales"),

            // Pricing
            ("pricing.pricelist.create", "Create Price List", "Pricing", "Create new price lists"),
            ("pricing.pricelist.read", "View Price Lists", "Pricing", "View price lists"),
            ("pricing.pricelist.update", "Update Price List", "Pricing", "Update price lists"),
            ("pricing.pricelist.delete", "Delete Price List", "Pricing", "Delete price lists"),
            ("pricing.campaign.create", "Create Campaign", "Pricing", "Create pricing campaigns"),
            ("pricing.campaign.read", "View Campaigns", "Pricing", "View pricing campaigns"),
            ("pricing.campaign.update", "Update Campaign", "Pricing", "Update pricing campaigns"),
            ("pricing.campaign.delete", "Delete Campaign", "Pricing", "Delete pricing campaigns"),

            // Procurement
            ("procurement.request.create", "Create Purchase Request", "Procurement", "Create purchase requests"),
            ("procurement.request.read", "View Purchase Requests", "Procurement", "View purchase requests"),
            ("procurement.request.approve", "Approve Purchase Request", "Procurement", "Approve purchase requests"),
            ("procurement.po.create", "Create Purchase Order", "Procurement", "Create purchase orders"),
            ("procurement.po.read", "View Purchase Orders", "Procurement", "View purchase orders"),
            ("procurement.po.approve", "Approve Purchase Order", "Procurement", "Approve purchase orders"),
            ("procurement.receiving.create", "Receive Goods", "Procurement", "Receive goods from suppliers"),
            ("procurement.receiving.read", "View Receivings", "Procurement", "View goods receipts"),

            // Customers & Suppliers
            ("customer.create", "Create Customer", "Customer", "Create new customers"),
            ("customer.read", "View Customers", "Customer", "View customer list"),
            ("customer.update", "Update Customer", "Customer", "Update customer information"),
            ("customer.delete", "Delete Customer", "Customer", "Delete customers"),
            ("supplier.create", "Create Supplier", "Supplier", "Create new suppliers"),
            ("supplier.read", "View Suppliers", "Supplier", "View supplier list"),
            ("supplier.update", "Update Supplier", "Supplier", "Update supplier information"),
            ("supplier.delete", "Delete Supplier", "Supplier", "Delete suppliers"),

            // Store & Warehouse
            ("store.create", "Create Store", "Store", "Create new stores"),
            ("store.read", "View Stores", "Store", "View store list"),
            ("store.update", "Update Store", "Store", "Update store information"),
            ("store.delete", "Delete Store", "Store", "Delete stores"),
            ("warehouse.create", "Create Warehouse", "Warehouse", "Create new warehouses"),
            ("warehouse.read", "View Warehouses", "Warehouse", "View warehouse list"),
            ("warehouse.update", "Update Warehouse", "Warehouse", "Update warehouse information"),
            ("warehouse.delete", "Delete Warehouse", "Warehouse", "Delete warehouses"),

            // Reporting
            ("reporting.sales.read", "View Sales Reports", "Reporting", "View sales reports"),
            ("reporting.inventory.read", "View Inventory Reports", "Reporting", "View inventory reports"),
            ("reporting.financial.read", "View Financial Reports", "Reporting", "View financial reports"),

            // System
            ("system.audit.read", "View Audit Logs", "System", "View system audit logs"),
            ("system.settings.manage", "Manage Settings", "System", "Manage system settings"),
        };

        return permissions.Select(p => new Permission
        {
            Id = GenerateDeterministicId(p.Code),
            Code = p.Code,
            Name = p.Name,
            Module = p.Module,
            Description = p.Description
        }).ToList();
    }

    private static Guid GenerateDeterministicId(string code)
    {
        var bytes = System.Text.Encoding.UTF8.GetBytes(code);
        using var md5 = System.Security.Cryptography.MD5.Create();
        var hash = md5.ComputeHash(bytes);
        return new Guid(hash);
    }
}
