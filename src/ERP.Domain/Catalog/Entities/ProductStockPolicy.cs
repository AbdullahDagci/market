using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductStockPolicy : BaseEntity
{
    public Guid ProductId { get; set; }
    public CostingMethod CostingMethod { get; set; } = CostingMethod.WeightedAverage;
    public bool LotTrackingRequired { get; set; }
    public bool ExpiryTrackingRequired { get; set; }
    public bool NegativeStockAllowed { get; set; }
    public decimal MinStockLevel { get; set; }
    public decimal MaxStockLevel { get; set; }
    public decimal ReorderPoint { get; set; }
    public decimal ReorderQuantity { get; set; }
    public int ShelfLifeDays { get; set; }
    public int ShelfLifeWarningDays { get; set; }
    public ExpiryAction ExpiryAction { get; set; } = ExpiryAction.Warn;
    public int LeadTimeDays { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;
}
