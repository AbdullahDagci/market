using ERP.Domain.Features.SystemAudit.Enums;

namespace ERP.Application.Features.SystemAudit.DTOs;

public record AuditLogDto(Guid Id, string EntityName, string EntityId, AuditAction Action, string? OldValues, string? NewValues, string? UserId, string? UserName, DateTime Timestamp, string? IpAddress);

public class AuditLogFilterRequest : ERP.Application.Common.PagedRequest
{
    public string? EntityName { get; set; }
    public string? EntityId { get; set; }
    public AuditAction? Action { get; set; }
    public string? UserId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
