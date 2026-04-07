using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities;

public class WarehouseZone : BaseEntity
{
    public Guid WarehouseId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public ZoneType ZoneType { get; set; }

    public Warehouse Warehouse { get; set; } = null!;
    public ICollection<WarehouseLocation> Locations { get; set; } = [];
}
