using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class ConsignmentStock : BaseEntity
{
    public Guid SupplierId { get; set; }
    public Guid ProductId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public decimal Quantity { get; set; }
    public decimal AgreedPrice { get; set; }
    public DateTime ReceivedDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public ConsignmentStatus Status { get; set; } = ConsignmentStatus.InStock;
    public string? Notes { get; set; }

    // Navigation
    public ICollection<ConsignmentStockMovement> Movements { get; set; } = [];
}
