using ERP.Application.Common;
using ERP.Application.Features.SystemAudit.DTOs;

namespace ERP.Application.Features.SystemAudit.Services;

public interface INotificationService
{
    Task<PagedResult<NotificationDto>> GetPagedAsync(NotificationFilterRequest filter, CancellationToken ct = default);
    Task<NotificationDto> CreateAsync(CreateNotificationRequest request, CancellationToken ct = default);
    Task MarkReadAsync(Guid id, CancellationToken ct = default);
    Task MarkAllReadAsync(Guid userId, CancellationToken ct = default);
    Task<int> GetUnreadCountAsync(Guid userId, CancellationToken ct = default);
}
