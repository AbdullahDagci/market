using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductUnit : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string Symbol { get; set; } = string.Empty;
    public bool IsDecimal { get; set; }
    public bool IsActive { get; set; } = true;

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
