using ERP.Domain.Common;

namespace ERP.Domain.Inventory.Entities;

public class InventoryMovementLine : BaseEntity
{
    public Guid MovementId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? LotId { get; set; }
    public decimal Quantity { get; set; } // + giriş, - çıkış
    public Guid? UnitId { get; set; }
    public decimal UnitCost { get; set; }
    public decimal TotalCost { get; set; }

    // Navigation
    public InventoryMovement Movement { get; set; } = null!;
    public InventoryLot? Lot { get; set; }
    public Catalog.Entities.Product? Product { get; set; }
}
