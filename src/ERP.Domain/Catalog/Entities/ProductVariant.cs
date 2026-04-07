using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductVariant : BaseEntity
{
    public Guid ParentProductId { get; set; }
    public string SKU { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;

    // Navigation
    public Product ParentProduct { get; set; } = null!;
    public ICollection<ProductVariantValue> VariantValues { get; set; } = [];
    public ICollection<ProductVariantBarcode> Barcodes { get; set; } = [];
}
