using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductVariantAttribute : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public ICollection<ProductVariantAttributeValue> Values { get; set; } = [];
}
