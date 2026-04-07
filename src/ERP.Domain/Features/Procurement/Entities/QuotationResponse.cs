using ERP.Domain.Common;

namespace ERP.Domain.Features.Procurement.Entities;

public class QuotationResponse : BaseEntity
{
    public Guid RfqSupplierId { get; set; }
    public DateTime ResponseDate { get; set; }
    public DateTime? ValidUntil { get; set; }
    public int? DeliveryDays { get; set; }
    public int? PaymentTermDays { get; set; }
    public string? Currency { get; set; }
    public string? Notes { get; set; }
    public decimal TotalAmount { get; set; }

    public RfqSupplier RfqSupplier { get; set; } = null!;
    public ICollection<QuotationResponseLine> Lines { get; set; } = [];
}

public class QuotationResponseLine : BaseEntity
{
    public Guid QuotationResponseId { get; set; }
    public Guid RfqLineId { get; set; }
    public Guid ProductId { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Quantity { get; set; }
    public decimal LineTotal { get; set; }
    public string? Notes { get; set; }

    public QuotationResponse QuotationResponse { get; set; } = null!;
    public RfqLine RfqLine { get; set; } = null!;
}
