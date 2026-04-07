using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InternalTransfer : BaseEntity
{
    public string TransferNumber { get; set; } = string.Empty;
    public Guid WarehouseId { get; set; }
    public Guid FromLocationId { get; set; }
    public Guid ToLocationId { get; set; }
    public InternalTransferStatus Status { get; set; } = InternalTransferStatus.Draft;
    public DateTime? TransferDate { get; set; }
    public Guid? TransferredBy { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public ICollection<InternalTransferLine> Lines { get; set; } = [];
}
