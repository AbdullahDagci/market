using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class Supplier : BaseEntity, ISoftDeletable
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? TaxNumber { get; set; }
    public string? TaxOffice { get; set; }
    public bool IsActive { get; set; } = true;

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    public ICollection<SupplierContact> Contacts { get; set; } = [];
    public ICollection<SupplierAddress> Addresses { get; set; } = [];
    public ICollection<SupplierPaymentTerm> PaymentTerms { get; set; } = [];
}
