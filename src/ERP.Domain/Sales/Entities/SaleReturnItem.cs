using ERP.Domain.Common;

namespace ERP.Domain.Sales.Entities;

public class SaleReturnItem : BaseEntity
{
    public Guid SaleReturnId { get; set; }
    public Guid OriginalSaleItemId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
    public Guid? LotId { get; set; }

    // Navigation
    public SaleReturn SaleReturn { get; set; } = null!;
    public SaleItem OriginalSaleItem { get; set; } = null!;
}
