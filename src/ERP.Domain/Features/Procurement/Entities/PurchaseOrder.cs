using ERP.Domain.Common;
using ERP.Domain.Entities;
using ERP.Domain.Features.Procurement.Enums;

namespace ERP.Domain.Features.Procurement.Entities;

public class PurchaseOrder : BaseEntity, ISoftDeletable
{
    public string OrderNumber { get; set; } = string.Empty;
    public Guid SupplierId { get; set; }
    public Guid WarehouseId { get; set; }
    public PurchaseOrderStatus Status { get; set; } = PurchaseOrderStatus.Draft;
    public DateTime OrderDate { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public string? Notes { get; set; }
    public decimal TotalAmount { get; set; }
    public PriceSource PriceSource { get; set; } = PriceSource.Manual;
    public Guid? QuotationResponseId { get; set; }
    public Guid? PurchaseContractId { get; set; }
    public Guid? PurchaseRequestId { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? CancelledBy { get; set; }
    public DateTime? CancelledAt { get; set; }
    public string? CancelReason { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }

    public Supplier Supplier { get; set; } = null!;
    public Warehouse Warehouse { get; set; } = null!;
    public PurchaseContract? PurchaseContract { get; set; }
    public PurchaseRequest? PurchaseRequest { get; set; }
    public ICollection<PurchaseOrderLine> Lines { get; set; } = [];
    public ICollection<GoodsReceipt> GoodsReceipts { get; set; } = [];
}

public class PurchaseOrderLine : BaseEntity
{
    public Guid PurchaseOrderId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid? UnitId { get; set; }
    public decimal OrderedQuantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public decimal LineTotal { get; set; }
    public Guid? QuotationResponseLineId { get; set; }
    public Guid? PurchaseContractLineId { get; set; }

    public PurchaseOrder PurchaseOrder { get; set; } = null!;
    public Catalog.Entities.Product? Product { get; set; }
    public Catalog.Entities.ProductUnit? Unit { get; set; }
}
