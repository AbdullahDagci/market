using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductVariantValue : BaseEntity
{
    public Guid ProductVariantId { get; set; }
    public Guid AttributeId { get; set; }
    public Guid AttributeValueId { get; set; }

    // Navigation
    public ProductVariant ProductVariant { get; set; } = null!;
    public ProductVariantAttribute Attribute { get; set; } = null!;
    public ProductVariantAttributeValue AttributeValue { get; set; } = null!;
}
