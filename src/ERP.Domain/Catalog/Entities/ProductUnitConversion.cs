using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductUnitConversion : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid FromUnitId { get; set; }
    public Guid ToUnitId { get; set; }
    public decimal ConversionFactor { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;
    public ProductUnit FromUnit { get; set; } = null!;
    public ProductUnit ToUnit { get; set; } = null!;
}
