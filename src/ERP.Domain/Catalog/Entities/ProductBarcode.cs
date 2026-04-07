using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;

namespace ERP.Domain.Catalog.Entities;

public class ProductBarcode : BaseEntity
{
    public Guid ProductId { get; set; }
    public string Barcode { get; set; } = string.Empty;
    public Guid? UnitId { get; set; }
    public BarcodeType BarcodeType { get; set; }
    public bool IsDefault { get; set; }
    /// <summary>
    /// Bu barkodun temsil ettiği miktar. Örn: adet barkodu=1, koli barkodu=10
    /// </summary>
    public decimal Quantity { get; set; } = 1;

    // Navigation
    public Product Product { get; set; } = null!;
    public ProductUnit? Unit { get; set; }
}
