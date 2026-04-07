using ERP.Domain.Common;
using ERP.Domain.Features.Procurement.Enums;

namespace ERP.Domain.Features.Procurement.Entities;

public class PurchaseRequest : BaseEntity, ISoftDeletable
{
    public string RequestNumber { get; set; } = string.Empty;
    public string? RequestedBy { get; set; }
    public string? DepartmentOrStore { get; set; }
    public DateTime RequestDate { get; set; }
    public PurchaseRequestStatus Status { get; set; } = PurchaseRequestStatus.Draft;
    public PurchaseRequestPriority Priority { get; set; } = PurchaseRequestPriority.Normal;
    public string? Notes { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? RejectionReason { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    public ICollection<PurchaseRequestLine> Lines { get; set; } = [];
}

public class PurchaseRequestLine : BaseEntity
{
    public Guid PurchaseRequestId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public string? Notes { get; set; }

    public PurchaseRequest PurchaseRequest { get; set; } = null!;
}
