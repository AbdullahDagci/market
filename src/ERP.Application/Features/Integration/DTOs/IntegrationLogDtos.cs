using ERP.Domain.Features.Integration.Enums;

namespace ERP.Application.Features.Integration.DTOs;

public record IntegrationLogDto(Guid Id, IntegrationDirection Direction, string System, string Operation, bool IsSuccess, string? ErrorMessage, int? DurationMs, DateTime CreatedAt);
public record IntegrationLogDetailDto(Guid Id, IntegrationDirection Direction, string System, string Operation, bool IsSuccess, string? Request, string? Response, string? ErrorMessage, int? DurationMs, DateTime CreatedAt);

public class IntegrationLogFilterRequest : ERP.Application.Common.PagedRequest
{
    public IntegrationDirection? Direction { get; set; }
    public string? System { get; set; }
    public bool? IsSuccess { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
