using ERP.Domain.Common;

namespace ERP.Domain.Features.Transfer.Entities;

public class TransferReceipt : BaseEntity
{
    public string ReceiptNumber { get; set; } = string.Empty;
    public Guid TransferShipmentId { get; set; }
    public Guid? WaybillId { get; set; }
    public string ReceivedBy { get; set; } = string.Empty;
    public DateTime ReceiptDate { get; set; }
    public string? Notes { get; set; }
    public bool HasDiscrepancy { get; set; }

    public TransferShipment TransferShipment { get; set; } = null!;
    public Waybill? Waybill { get; set; }
    public ICollection<TransferReceiptLine> Lines { get; set; } = [];
    public TransferDiscrepancy? Discrepancy { get; set; }
}

public class TransferReceiptLine : BaseEntity
{
    public Guid TransferReceiptId { get; set; }
    public Guid TransferShipmentLineId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public decimal ExpectedQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public Guid? LotId { get; set; }

    public TransferReceipt TransferReceipt { get; set; } = null!;
    public TransferShipmentLine TransferShipmentLine { get; set; } = null!;
}
