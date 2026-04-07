using ERP.Domain.Common;

namespace ERP.Domain.Sales.Entities;

public class SaleItemBundleDetail : BaseEntity
{
    public Guid SaleItemId { get; set; }
    public Guid ComponentProductId { get; set; }
    public Guid? ComponentVariantId { get; set; }
    public decimal ComponentQuantity { get; set; }
    public decimal ComponentUnitCost { get; set; }

    // Navigation
    public SaleItem SaleItem { get; set; } = null!;
}
