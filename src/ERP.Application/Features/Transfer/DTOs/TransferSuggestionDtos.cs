using ERP.Domain.Features.Transfer.Entities;

namespace ERP.Application.Features.Transfer.DTOs;

// ── Transfer Suggestion ──

public record SuggestionResponse(
    Guid Id,
    string SourceLocationName,
    string DestLocationName,
    Guid ProductId,
    string ProductName,
    string ProductCode,
    decimal SuggestedQuantity,
    decimal SourceCurrentStock,
    decimal DestCurrentStock,
    string Status,
    DateTime CreatedAt);

public record SuggestionListResponse(
    Guid Id,
    string SourceName,
    string DestName,
    string ProductName,
    decimal SuggestedQuantity,
    string Status,
    DateTime CreatedAt);

public class SuggestionFilterRequest : ERP.Application.Common.PagedRequest
{
    public TransferSuggestionStatus? Status { get; set; }
    public Guid? DestLocationId { get; set; }
}
