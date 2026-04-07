using ERP.Domain.Common;

namespace ERP.Domain.Features.Transfer.Entities;

public class DeliveryScheduleException : BaseEntity
{
    public Guid DeliveryScheduleId { get; set; }
    public DateOnly ExceptionDate { get; set; }
    public DeliveryExceptionType ExceptionType { get; set; }
    public DateOnly? NewDeliveryDate { get; set; }
    public string Reason { get; set; } = string.Empty;

    // Navigation
    public DeliverySchedule DeliverySchedule { get; set; } = null!;
}
