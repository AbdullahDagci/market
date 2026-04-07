namespace ERP.Domain.Entities;

public enum SupplierPerformanceEventType
{
    LateDelivery = 0,
    EarlyDelivery = 1,
    OnTimeDelivery = 2,
    ShortDelivery = 3,
    OverDelivery = 4,
    QualityIssue = 5,
    PriceIncrease = 6,
    PriceDecrease = 7,
    ReturnProcessed = 8
}
