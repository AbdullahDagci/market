using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class SupplierAddress : BaseEntity
{
    public Guid SupplierId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string AddressLine { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string? District { get; set; }

    public Supplier Supplier { get; set; } = null!;
}
