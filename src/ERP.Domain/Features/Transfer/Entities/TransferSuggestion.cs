using ERP.Domain.Common;
using ERP.Domain.Inventory.Enums;

namespace ERP.Domain.Features.Transfer.Entities;

public class TransferSuggestion : BaseEntity
{
    public LocationType SourceLocationType { get; set; }
    public Guid SourceLocationId { get; set; }
    public LocationType DestLocationType { get; set; }
    public Guid DestLocationId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal SuggestedQuantity { get; set; }
    public decimal SourceCurrentStock { get; set; }
    public decimal DestCurrentStock { get; set; }
    public TransferSuggestionStatus Status { get; set; } = TransferSuggestionStatus.Pending;
    public string? ProcessedBy { get; set; }
    public DateTime? ProcessedAt { get; set; }

    // Navigation
    public Domain.Catalog.Entities.Product Product { get; set; } = null!;
    public Domain.Catalog.Entities.ProductVariant? ProductVariant { get; set; }
}
