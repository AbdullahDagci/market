using ERP.Domain.Common;

namespace ERP.Domain.Features.Procurement.Entities;

public class GoodsReceipt : BaseEntity
{
    public string GrNumber { get; set; } = string.Empty;
    public Guid PurchaseOrderId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? WarehouseLocationId { get; set; }
    public DateTime ReceiptDate { get; set; }
    public string? ReceivedBy { get; set; }
    public string? Notes { get; set; }

    public PurchaseOrder PurchaseOrder { get; set; } = null!;
    public ICollection<GoodsReceiptLine> Lines { get; set; } = [];
    public ICollection<SupplierInvoiceReference> InvoiceReferences { get; set; } = [];
}

public class GoodsReceiptLine : BaseEntity
{
    public Guid GoodsReceiptId { get; set; }
    public Guid PurchaseOrderLineId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public Guid? UnitId { get; set; }
    public decimal UnitPrice { get; set; }
    public string? LotNumber { get; set; }
    public DateTime? ExpiryDate { get; set; }

    public GoodsReceipt GoodsReceipt { get; set; } = null!;
    public PurchaseOrderLine PurchaseOrderLine { get; set; } = null!;
}

public class SupplierInvoiceReference : BaseEntity
{
    public Guid GoodsReceiptId { get; set; }
    public string? InvoiceNumber { get; set; }
    public DateTime? InvoiceDate { get; set; }
    public decimal? InvoiceAmount { get; set; }

    public GoodsReceipt GoodsReceipt { get; set; } = null!;
}
