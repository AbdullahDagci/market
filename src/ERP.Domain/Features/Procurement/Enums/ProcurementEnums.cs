namespace ERP.Domain.Features.Procurement.Enums;

public enum PurchaseRequestStatus
{
    Draft = 0,
    Submitted = 1,
    Approved = 2,
    Rejected = 3,
    Converted = 4,
    Cancelled = 5
}

public enum PurchaseRequestPriority
{
    Low = 0,
    Normal = 1,
    High = 2,
    Urgent = 3
}

public enum RfqStatus
{
    Draft = 0,
    Sent = 1,
    Closed = 2,
    Evaluated = 3,
    Cancelled = 4
}

public enum RfqSupplierResponseStatus
{
    Pending = 0,
    Responded = 1,
    Declined = 2,
    NoResponse = 3
}

public enum SelectionReason
{
    BestPrice = 0,
    BestDelivery = 1,
    BestQuality = 2,
    ExistingRelationship = 3,
    ContractObligation = 4,
    Other = 5
}

public enum PurchaseContractStatus
{
    Draft = 0,
    Active = 1,
    Expired = 2,
    Terminated = 3
}

public enum PurchaseOrderStatus
{
    Draft = 0,
    Approved = 1,
    PartiallyReceived = 2,
    FullyReceived = 3,
    Closed = 4,
    Cancelled = 5
}

public enum PriceSource
{
    Manual = 0,
    Quotation = 1,
    Contract = 2
}
