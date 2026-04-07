using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class CardCategory : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Color { get; set; }
    public decimal DiscountRate { get; set; }
    public bool IsLoadable { get; set; }
    public decimal? MinLoadAmount { get; set; }
    public decimal? MaxLoadAmount { get; set; }
    public decimal? MaxBalance { get; set; }
    public int? ValidityMonths { get; set; }

    public ICollection<CustomerCard> Cards { get; set; } = [];
}
