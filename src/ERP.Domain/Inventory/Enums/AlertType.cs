namespace ERP.Domain.Inventory.Enums;

public enum AlertType
{
    BelowMinStock = 0,
    BelowReorderPoint = 1,
    ExpiringLot = 2,
    ExpiredLot = 3,
    SlowMoving = 4,
    Overstock = 5,
    NegativeStock = 6
}
