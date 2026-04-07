using ERP.Domain.Common;
using ERP.Domain.Features.Waste.Enums;

namespace ERP.Domain.Features.Waste.Entities;

public class WasteRecordItem : BaseEntity
{
    public Guid WasteRecordId { get; set; }
    public Guid ProductId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitCost { get; set; }
    public decimal TotalCost { get; set; }
    public WasteReasonCode ReasonCode { get; set; }
    public string? PhotoUrl { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public WasteRecord WasteRecord { get; set; } = null!;
}
