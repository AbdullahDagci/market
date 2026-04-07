using ERP.Domain.Common;
using ERP.Domain.Features.Procurement.Enums;

namespace ERP.Domain.Features.Procurement.Entities;

public class QuotationEvaluation : BaseEntity
{
    public Guid RequestForQuotationId { get; set; }
    public string? EvaluatedBy { get; set; }
    public DateTime EvaluatedAt { get; set; }
    public string? Notes { get; set; }

    public RequestForQuotation RequestForQuotation { get; set; } = null!;
    public ICollection<QuotationEvaluationLine> Lines { get; set; } = [];
}

public class QuotationEvaluationLine : BaseEntity
{
    public Guid QuotationEvaluationId { get; set; }
    public Guid RfqLineId { get; set; }
    public Guid SelectedQuotationResponseLineId { get; set; }
    public SelectionReason SelectionReason { get; set; }
    public string? SelectionNotes { get; set; }

    public QuotationEvaluation QuotationEvaluation { get; set; } = null!;
    public RfqLine RfqLine { get; set; } = null!;
    public QuotationResponseLine SelectedQuotationResponseLine { get; set; } = null!;
}
