using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class SupplierContact : BaseEntity
{
    public Guid SupplierId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public bool IsPrimary { get; set; }

    public Supplier Supplier { get; set; } = null!;
}
