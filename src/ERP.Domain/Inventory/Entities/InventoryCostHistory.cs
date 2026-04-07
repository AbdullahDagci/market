using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventoryCostHistory : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public DateTime TransactionDate { get; set; }
    public Guid MovementLineId { get; set; }
    public CostingMethod CostingMethod { get; set; }
    public decimal QuantityBefore { get; set; }
    public decimal QuantityAfter { get; set; }
    public decimal CostBefore { get; set; }
    public decimal CostAfter { get; set; }
    public decimal UnitCost { get; set; }
    public string? Notes { get; set; }
}
