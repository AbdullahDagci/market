using ERP.Domain.Common;

namespace ERP.Domain.Features.Transfer.Entities;

public class DeliverySchedule : BaseEntity
{
    public Guid StoreId { get; set; }
    public Guid WarehouseId { get; set; }
    public DayOfWeek DayOfWeek { get; set; }
    public TimeOnly CutoffTime { get; set; }
    public TimeOnly DeliveryTime { get; set; }
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }

    // Navigation
    public Domain.Entities.Store Store { get; set; } = null!;
    public Domain.Entities.Warehouse Warehouse { get; set; } = null!;
    public ICollection<DeliveryScheduleException> Exceptions { get; set; } = [];
}
