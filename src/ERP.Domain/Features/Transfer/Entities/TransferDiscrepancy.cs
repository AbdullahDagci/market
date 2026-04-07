using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Enums;

namespace ERP.Domain.Features.Transfer.Entities;

public class TransferDiscrepancy : BaseEntity
{
    public string DiscrepancyNumber { get; set; } = string.Empty;
    public Guid TransferReceiptId { get; set; }
    public DiscrepancyStatus Status { get; set; } = DiscrepancyStatus.Open;
    public string? ResolvedBy { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public string? ResolutionNotes { get; set; }

    public TransferReceipt TransferReceipt { get; set; } = null!;
    public ICollection<TransferDiscrepancyLine> Lines { get; set; } = [];
}

public class TransferDiscrepancyLine : BaseEntity
{
    public Guid TransferDiscrepancyId { get; set; }
    public Guid TransferReceiptLineId { get; set; }
    public Guid ProductId { get; set; }
    public decimal ExpectedQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public decimal DiscrepancyQuantity { get; set; }
    public DiscrepancyType DiscrepancyType { get; set; }
    public string? Notes { get; set; }
    public string? PhotoUrl { get; set; }

    public TransferDiscrepancy TransferDiscrepancy { get; set; } = null!;
    public TransferReceiptLine TransferReceiptLine { get; set; } = null!;
    public ICollection<TransferDiscrepancyAction> Actions { get; set; } = [];
}

public class TransferDiscrepancyAction : BaseEntity
{
    public Guid TransferDiscrepancyLineId { get; set; }
    public DiscrepancyActionType ActionType { get; set; }
    public string ActionBy { get; set; } = string.Empty;
    public DateTime ActionAt { get; set; }
    public string? Notes { get; set; }
    public Guid? InventoryMovementId { get; set; }

    public TransferDiscrepancyLine TransferDiscrepancyLine { get; set; } = null!;
}
