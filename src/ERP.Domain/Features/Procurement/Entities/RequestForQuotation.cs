using ERP.Domain.Common;
using ERP.Domain.Features.Procurement.Enums;

namespace ERP.Domain.Features.Procurement.Entities;

public class RequestForQuotation : BaseEntity, ISoftDeletable
{
    public string RfqNumber { get; set; } = string.Empty;
    public Guid? PurchaseRequestId { get; set; }
    public string? Title { get; set; }
    public string? Description { get; set; }
    public DateTime? SubmissionDeadline { get; set; }
    public RfqStatus Status { get; set; } = RfqStatus.Draft;
    public string? CreatedByUser { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    public PurchaseRequest? PurchaseRequest { get; set; }
    public ICollection<RfqLine> Lines { get; set; } = [];
    public ICollection<RfqSupplier> Suppliers { get; set; } = [];
}

public class RfqLine : BaseEntity
{
    public Guid RequestForQuotationId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal Quantity { get; set; }
    public string? Specifications { get; set; }

    public RequestForQuotation RequestForQuotation { get; set; } = null!;
}

public class RfqSupplier : BaseEntity
{
    public Guid RequestForQuotationId { get; set; }
    public Guid SupplierId { get; set; }
    public DateTime? SentAt { get; set; }
    public RfqSupplierResponseStatus ResponseStatus { get; set; } = RfqSupplierResponseStatus.Pending;

    public RequestForQuotation RequestForQuotation { get; set; } = null!;
    public QuotationResponse? QuotationResponse { get; set; }
}
