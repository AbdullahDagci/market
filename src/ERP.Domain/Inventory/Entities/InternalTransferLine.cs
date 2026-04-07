using ERP.Domain.Common;

namespace ERP.Domain.Inventory.Entities;

public class InternalTransferLine : BaseEntity
{
    public Guid InternalTransferId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? LotId { get; set; }
    public decimal Quantity { get; set; }
    public Guid? UnitId { get; set; }

    // Navigation
    public InternalTransfer InternalTransfer { get; set; } = null!;
}
