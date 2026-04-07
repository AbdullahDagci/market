namespace ERP.Domain.Inventory.Enums;

public enum InventoryDocumentType
{
    GoodsReceipt = 0,
    TransferShipment = 1,
    TransferReceipt = 2,
    InternalTransfer = 3,
    SaleComplete = 4,
    SaleReturn = 5,
    CountAdjustmentPlus = 6,
    CountAdjustmentMinus = 7,
    WastePosting = 8,
    ManualAdjustment = 9,
    OpeningStock = 10,
    ConsignmentReceive = 11,
    ConsignmentReturn = 12,
    ConsignmentSale = 13,
    ExpiryWriteOff = 14,
    DiscrepancyAdjustment = 15
}
