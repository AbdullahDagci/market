using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities;

public class OkcDevice : BaseEntity
{
    public Guid StoreId { get; set; }
    public Guid? CashRegisterId { get; set; }
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public OkcConnectionType ConnectionType { get; set; }
    public string? IpAddress { get; set; }
    public int? Port { get; set; }
    public OkcDeviceStatus Status { get; set; } = OkcDeviceStatus.Active;

    public Store Store { get; set; } = null!;
    public StoreCashRegister? CashRegister { get; set; }
    public ICollection<ZReport> ZReports { get; set; } = [];
}
