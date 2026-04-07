using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductBundleLine : BaseEntity
{
    public Guid ProductBundleId { get; set; }
    public Guid ComponentProductId { get; set; }
    public Guid? ComponentVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal Quantity { get; set; }

    // Navigation
    public ProductBundle ProductBundle { get; set; } = null!;
    public Product ComponentProduct { get; set; } = null!;
    public ProductVariant? ComponentVariant { get; set; }
    public ProductUnit Unit { get; set; } = null!;
}
