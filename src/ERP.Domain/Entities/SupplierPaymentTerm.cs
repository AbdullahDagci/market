using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class SupplierPaymentTerm : BaseEntity
{
    public Guid SupplierId { get; set; }
    public int DayCount { get; set; }
    public string? Description { get; set; }

    public Supplier Supplier { get; set; } = null!;
}
