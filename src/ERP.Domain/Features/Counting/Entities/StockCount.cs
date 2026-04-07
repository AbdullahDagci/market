using ERP.Domain.Common;
using ERP.Domain.Features.Counting.Enums;

namespace ERP.Domain.Features.Counting.Entities;

public class StockCount : BaseEntity
{
    public string CountNumber { get; set; } = string.Empty;
    public Guid LocationId { get; set; }
    public CountType CountType { get; set; }
    public StockCountStatus Status { get; set; } = StockCountStatus.Draft;
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public ICollection<StockCountItem> Items { get; set; } = [];
}
