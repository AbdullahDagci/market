using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Inventory.Entities;

public class ReorderSuggestion : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public LocationType LocationType { get; set; }
    public Guid LocationId { get; set; }
    public decimal CurrentQuantity { get; set; }
    public decimal ReorderPoint { get; set; }
    public decimal SuggestedQuantity { get; set; }
    public Guid? PreferredSupplierId { get; set; }
    public int EstimatedLeadTimeDays { get; set; }
    public ReorderStatus Status { get; set; } = ReorderStatus.Pending;
    public string? ConvertedToDocumentType { get; set; }
    public Guid? ConvertedToDocumentId { get; set; }
}
