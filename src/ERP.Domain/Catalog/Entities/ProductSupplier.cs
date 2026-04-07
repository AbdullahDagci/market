using ERP.Domain.Common;
using ERP.Domain.Entities;

namespace ERP.Domain.Catalog.Entities;

public class ProductSupplier : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid SupplierId { get; set; }
    public string? SupplierProductCode { get; set; }
    public int LeadTimeDays { get; set; }
    public decimal MinOrderQuantity { get; set; }
    public decimal LastPurchasePrice { get; set; }
    public bool IsPreferred { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;
    public Supplier Supplier { get; set; } = null!;
}
