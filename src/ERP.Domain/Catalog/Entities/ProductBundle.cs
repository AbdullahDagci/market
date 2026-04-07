using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductBundle : BaseEntity
{
    public Guid BundleProductId { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public Product BundleProduct { get; set; } = null!;
    public ICollection<ProductBundleLine> Lines { get; set; } = [];
}
