using ERP.Domain.Common;
using ERP.Domain.Entities;
using ERP.Domain.Features.Procurement.Enums;

namespace ERP.Domain.Features.Procurement.Entities;

public class PurchaseContract : BaseEntity, ISoftDeletable
{
    public string ContractNumber { get; set; } = string.Empty;
    public Guid SupplierId { get; set; }
    public string? Title { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public PurchaseContractStatus Status { get; set; } = PurchaseContractStatus.Draft;
    public int? PaymentTermDays { get; set; }
    public string? Notes { get; set; }
    public string? SignedBy { get; set; }
    public DateTime? SignedAt { get; set; }
    public bool AutoRenew { get; set; }
    public int? RenewalTermMonths { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    public Supplier Supplier { get; set; } = null!;
    public ICollection<PurchaseContractLine> Lines { get; set; } = [];
}

public class PurchaseContractLine : BaseEntity
{
    public Guid PurchaseContractId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal AgreedPrice { get; set; }
    public decimal? MinQuantity { get; set; }
    public decimal? MaxQuantity { get; set; }
    public string? Notes { get; set; }

    public PurchaseContract PurchaseContract { get; set; } = null!;
}
