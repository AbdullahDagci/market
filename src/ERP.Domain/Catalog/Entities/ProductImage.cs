using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductImage : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? ThumbnailUrl { get; set; }
    public int SortOrder { get; set; }
    public bool IsDefault { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;
    public ProductVariant? ProductVariant { get; set; }
}
