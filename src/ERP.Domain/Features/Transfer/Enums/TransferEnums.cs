namespace ERP.Domain.Features.Transfer.Enums;

public enum RequisitionStatus
{
    Draft = 0,
    Submitted = 1,
    Approved = 2,
    Rejected = 3,
    Processing = 4,
    Fulfilled = 5,
    PartiallyFulfilled = 6,
    Cancelled = 7
}

public enum RequisitionPriority
{
    Low = 0,
    Normal = 1,
    High = 2,
    Urgent = 3
}

public enum TransferType
{
    WarehouseToStore = 0,
    StoreToStore = 1,
    StoreToWarehouse = 2,
    WarehouseToWarehouse = 3
}

public enum TransferOrderStatus
{
    Draft = 0,
    Approved = 1,
    Shipped = 2,
    PartiallyReceived = 3,
    FullyReceived = 4,
    Closed = 5,
    Cancelled = 6
}

public enum WaybillType
{
    Outgoing = 0,
    Incoming = 1,
    Return = 2
}

public enum WaybillStatus
{
    Created = 0,
    InTransit = 1,
    Delivered = 2,
    Cancelled = 3
}

public enum DiscrepancyStatus
{
    Open = 0,
    UnderInvestigation = 1,
    Resolved = 2,
    Closed = 3
}

public enum DiscrepancyType
{
    Shortage = 0,
    Surplus = 1,
    Damaged = 2,
    WrongProduct = 3,
    QualityIssue = 4
}

public enum DiscrepancyActionType
{
    AcceptAsIs = 0,
    RequestReshipment = 1,
    ReturnToSource = 2,
    WriteOff = 3,
    AdjustInventory = 4
}
