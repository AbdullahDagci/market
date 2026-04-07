using ERP.Domain.Features.Counting.Enums;

namespace ERP.Application.Features.Counting.DTOs;

public record StockCountDto(Guid Id, string CountNumber, Guid LocationId, CountType CountType, StockCountStatus Status, DateTime? StartedAt, DateTime? CompletedAt, string? ApprovedBy, DateTime? ApprovedAt, string? Notes, DateTime CreatedAt);
public record StockCountDetailDto(Guid Id, string CountNumber, Guid LocationId, CountType CountType, StockCountStatus Status, DateTime? StartedAt, DateTime? CompletedAt, string? ApprovedBy, DateTime? ApprovedAt, string? Notes, DateTime CreatedAt, List<StockCountItemDto> Items);
public record CreateStockCountRequest(Guid LocationId, CountType CountType, string? Notes);

public record StockCountItemDto(Guid Id, Guid StockCountId, Guid ProductId, Guid? ProductVariantId, decimal SystemQuantity, decimal CountedQuantity, decimal Difference, string? Notes);
public record AddStockCountItemRequest(Guid ProductId, Guid? ProductVariantId, decimal CountedQuantity, string? Notes);

public class StockCountFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? LocationId { get; set; }
    public StockCountStatus? Status { get; set; }
}
