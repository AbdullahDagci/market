using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class Product : BaseEntity, ISoftDeletable
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public ProductType ProductType { get; set; }
    public Guid CategoryId { get; set; }
    public Guid? BrandId { get; set; }
    public Guid PrimaryUnitId { get; set; }
    public Guid? TaxProfileId { get; set; }
    public bool IsActive { get; set; } = true;
    public string? ImageUrl { get; set; }
    public int SortOrder { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    // Navigation
    public Category Category { get; set; } = null!;
    public Brand? Brand { get; set; }
    public ProductUnit PrimaryUnit { get; set; } = null!;
    public ProductTaxProfile? TaxProfile { get; set; }
    public ProductStockPolicy? StockPolicy { get; set; }
    public ProductStorageRule? StorageRule { get; set; }
    public ICollection<ProductBarcode> Barcodes { get; set; } = [];
    public ICollection<ProductUnitConversion> UnitConversions { get; set; } = [];
    public ICollection<ProductSupplier> Suppliers { get; set; } = [];
    public ICollection<ProductVariant> Variants { get; set; } = [];
    public ICollection<ProductVariantAttribute> VariantAttributes { get; set; } = [];
    public ICollection<ProductBundle> Bundles { get; set; } = [];
    public ICollection<ProductTagMapping> TagMappings { get; set; } = [];
    public ICollection<ProductImage> Images { get; set; } = [];
}
