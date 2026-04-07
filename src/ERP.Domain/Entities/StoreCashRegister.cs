using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class StoreCashRegister : BaseEntity
{
    public Guid StoreId { get; set; }
    public string RegisterNumber { get; set; } = string.Empty;
    public string? Name { get; set; }
    public bool IsActive { get; set; } = true;

    public Store Store { get; set; } = null!;
    public ICollection<OkcDevice> OkcDevices { get; set; } = [];
}
