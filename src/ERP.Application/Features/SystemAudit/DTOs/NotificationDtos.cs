using ERP.Domain.Features.SystemAudit.Enums;

namespace ERP.Application.Features.SystemAudit.DTOs;

public record NotificationDto(Guid Id, Guid UserId, string Title, string Message, NotificationType Type, bool IsRead, DateTime? ReadAt, string? ReferenceType, Guid? ReferenceId, DateTime CreatedAt);
public record CreateNotificationRequest(Guid UserId, string Title, string Message, NotificationType Type, string? ReferenceType, Guid? ReferenceId);

public class NotificationFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? UserId { get; set; }
    public bool? IsRead { get; set; }
    public NotificationType? Type { get; set; }
}
