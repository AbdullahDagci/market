using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;

namespace ERP.Domain.Sales.Entities;

public class SaleItem : BaseEntity
{
    public Guid SaleId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? VariantName { get; set; }
    public string? Barcode { get; set; }
    public ProductType ProductType { get; set; }
    public Guid? UnitId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal UnitCost { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TaxRate { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal LineTotal { get; set; }
    public decimal LineCost { get; set; }
    public Guid? LotId { get; set; }
    public bool IsWeighted { get; set; }
    public decimal? Weight { get; set; }

    // Navigation
    public Sale Sale { get; set; } = null!;
    public ICollection<SaleItemBundleDetail> BundleDetails { get; set; } = [];
}
