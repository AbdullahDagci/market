using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductVariantAttributeValue : BaseEntity
{
    public Guid AttributeId { get; set; }
    public string Value { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    // Navigation
    public ProductVariantAttribute Attribute { get; set; } = null!;
}
