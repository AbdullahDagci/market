using ERP.Domain.Common;
using ERP.Domain.Features.Pricing.Enums;

namespace ERP.Domain.Features.Pricing.Entities;

public class PriceHistory : BaseEntity
{
    public Guid ProductId { get; set; }
    public Guid? StoreId { get; set; }
    public decimal OldPrice { get; set; }
    public decimal NewPrice { get; set; }
    public PriceSource Source { get; set; }
    public string? ChangedBy { get; set; }
    public DateTime ChangeDate { get; set; }
    public string? Notes { get; set; }
}
