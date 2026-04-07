using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductVariantBarcode : BaseEntity
{
    public Guid ProductVariantId { get; set; }
    public string Barcode { get; set; } = string.Empty;
    public Guid? UnitId { get; set; }
    public bool IsDefault { get; set; }

    // Navigation
    public ProductVariant ProductVariant { get; set; } = null!;
    public ProductUnit? Unit { get; set; }
}
