using ERP.Domain.Features.Pricing.Enums;

namespace ERP.Application.Features.Pricing.DTOs;

public record PriceHistoryDto(Guid Id, Guid ProductId, Guid? StoreId, decimal OldPrice, decimal NewPrice, PriceSource Source, string? ChangedBy, DateTime ChangeDate, string? Notes);
public class PriceHistoryFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? ProductId { get; set; }
    public Guid? StoreId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
