using ERP.Domain.Common;
using ERP.Domain.Features.Waste.Enums;

namespace ERP.Domain.Features.Waste.Entities;

public class WasteRecord : BaseEntity
{
    public string WasteNumber { get; set; } = string.Empty;
    public Guid LocationId { get; set; }
    public DateTime WasteDate { get; set; }
    public decimal TotalCost { get; set; }
    public WasteRecordStatus Status { get; set; } = WasteRecordStatus.Draft;
    public string? Notes { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }

    // Navigation
    public ICollection<WasteRecordItem> Items { get; set; } = [];
}
