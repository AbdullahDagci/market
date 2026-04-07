using ERP.Domain.Features.Waste.Enums;

namespace ERP.Application.Features.Waste.DTOs;

public record WasteRecordDto(Guid Id, string WasteNumber, Guid LocationId, DateTime WasteDate, decimal TotalCost, WasteRecordStatus Status, string? Notes, string? ApprovedBy, DateTime? ApprovedAt, DateTime CreatedAt);
public record WasteRecordDetailDto(Guid Id, string WasteNumber, Guid LocationId, DateTime WasteDate, decimal TotalCost, WasteRecordStatus Status, string? Notes, string? ApprovedBy, DateTime? ApprovedAt, DateTime CreatedAt, List<WasteRecordItemDto> Items);
public record CreateWasteRecordRequest(Guid LocationId, DateTime WasteDate, string? Notes);

public record WasteRecordItemDto(Guid Id, Guid WasteRecordId, Guid ProductId, decimal Quantity, decimal UnitCost, decimal TotalCost, WasteReasonCode ReasonCode, string? PhotoUrl, string? Notes);
public record AddWasteRecordItemRequest(Guid ProductId, decimal Quantity, decimal UnitCost, WasteReasonCode ReasonCode, string? PhotoUrl, string? Notes);

public class WasteFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? LocationId { get; set; }
    public WasteRecordStatus? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
