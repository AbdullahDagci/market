using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductTag : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Color { get; set; }
    public bool IsActive { get; set; } = true;

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    // Navigation
    public ICollection<ProductTagMapping> ProductMappings { get; set; } = [];
}
