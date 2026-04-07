using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductStorageRule : BaseEntity
{
    public Guid ProductId { get; set; }
    public StorageType StorageType { get; set; }
    public decimal? MinTemp { get; set; }
    public decimal? MaxTemp { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;
}
