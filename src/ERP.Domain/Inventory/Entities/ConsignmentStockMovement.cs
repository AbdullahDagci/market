using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class ConsignmentStockMovement : BaseEntity
{
    public Guid ConsignmentStockId { get; set; }
    public ConsignmentMovementType MovementType { get; set; }
    public decimal Quantity { get; set; }
    public DateTime MovementDate { get; set; }
    public Guid? ReferenceDocumentId { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public ConsignmentStock ConsignmentStock { get; set; } = null!;
}
