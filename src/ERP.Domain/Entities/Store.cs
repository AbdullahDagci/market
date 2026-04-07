using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class Store : BaseEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? City { get; set; }
    public string? District { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;

    public ICollection<StoreCashRegister> CashRegisters { get; set; } = [];
    public ICollection<StoreSection> Sections { get; set; } = [];
    public ICollection<OkcDevice> OkcDevices { get; set; } = [];
}
