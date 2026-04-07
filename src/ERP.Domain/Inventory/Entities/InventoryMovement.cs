using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class InventoryMovement : BaseEntity
{
    public InventoryDocumentType DocumentType { get; set; }
    public Guid DocumentId { get; set; }
    public string DocumentNumber { get; set; } = string.Empty;
    public DateTime MovementDate { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public ICollection<InventoryMovementLine> Lines { get; set; } = [];
}
