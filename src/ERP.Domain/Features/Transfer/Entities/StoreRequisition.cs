using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Enums;

namespace ERP.Domain.Features.Transfer.Entities;

public class StoreRequisition : BaseEntity
{
    public string RequisitionNumber { get; set; } = string.Empty;
    public Guid RequestingStoreId { get; set; }
    public string RequestedBy { get; set; } = string.Empty;
    public DateTime RequestDate { get; set; }
    public RequisitionStatus Status { get; set; } = RequisitionStatus.Draft;
    public RequisitionPriority Priority { get; set; } = RequisitionPriority.Normal;
    public string? Notes { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? RejectionReason { get; set; }

    public ICollection<StoreRequisitionLine> Lines { get; set; } = [];
    public ICollection<TransferOrder> TransferOrders { get; set; } = [];
}

public class StoreRequisitionLine : BaseEntity
{
    public Guid StoreRequisitionId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public decimal ApprovedQuantity { get; set; }
    public decimal FulfilledQuantity { get; set; }
    public string? Notes { get; set; }

    public StoreRequisition StoreRequisition { get; set; } = null!;
}
