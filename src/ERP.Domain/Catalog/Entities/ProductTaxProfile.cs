using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductTaxProfile : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public decimal TaxRate { get; set; }
    public string? Description { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
