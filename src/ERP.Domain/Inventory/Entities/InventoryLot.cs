using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventoryLot : BaseEntity
{
    public Guid ProductId { get; set; }
    public string LotNumber { get; set; } = string.Empty;
    public DateTime? ExpiryDate { get; set; }
    public DateTime? ManufactureDate { get; set; }
    public Guid? SupplierId { get; set; }
    public LotStatus Status { get; set; } = LotStatus.Active;
    public string? Notes { get; set; }
}
