using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class WarehouseLocation : BaseEntity
{
    public Guid ZoneId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string? Aisle { get; set; }
    public string? Rack { get; set; }
    public string? Shelf { get; set; }

    public WarehouseZone Zone { get; set; } = null!;
}
