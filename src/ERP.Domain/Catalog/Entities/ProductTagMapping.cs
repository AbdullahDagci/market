using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductTagMapping : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid TagId { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;
    public ProductTag Tag { get; set; } = null!;
}
