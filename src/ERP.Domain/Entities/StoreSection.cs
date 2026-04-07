using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class StoreSection : BaseEntity
{
    public Guid StoreId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;

    public Store Store { get; set; } = null!;
}
