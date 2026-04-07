using ERP.Domain.Common;

namespace ERP.Domain.Features.Transfer.Entities;

public class RequisitionTemplate : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public Guid StoreId { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public int UsageCount { get; set; }

    // Navigation
    public Domain.Entities.Store Store { get; set; } = null!;
    public ICollection<RequisitionTemplateLine> Lines { get; set; } = [];
}

public class RequisitionTemplateLine : BaseEntity
{
    public Guid RequisitionTemplateId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal DefaultQuantity { get; set; }
    public int SortOrder { get; set; }

    // Navigation
    public RequisitionTemplate RequisitionTemplate { get; set; } = null!;
    public Domain.Catalog.Entities.Product Product { get; set; } = null!;
    public Domain.Catalog.Entities.ProductVariant? ProductVariant { get; set; }
    public Domain.Catalog.Entities.ProductUnit Unit { get; set; } = null!;
}
