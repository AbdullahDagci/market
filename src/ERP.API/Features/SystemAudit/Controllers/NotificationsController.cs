using Asp.Versioning;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Application.Features.SystemAudit.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.SystemAudit.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/notifications")]
[ApiController]
[Authorize]
public class NotificationsController(INotificationService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] NotificationFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateNotificationRequest request, CancellationToken ct)
        => Ok(await service.CreateAsync(request, ct));

    [HttpPost("{id:guid}/read")]
    public async Task<IActionResult> MarkRead(Guid id, CancellationToken ct)
    {
        await service.MarkReadAsync(id, ct);
        return NoContent();
    }

    [HttpPost("users/{userId:guid}/read-all")]
    public async Task<IActionResult> MarkAllRead(Guid userId, CancellationToken ct)
    {
        await service.MarkAllReadAsync(userId, ct);
        return NoContent();
    }

    [HttpGet("users/{userId:guid}/unread-count")]
    public async Task<IActionResult> GetUnreadCount(Guid userId, CancellationToken ct)
        => Ok(new { count = await service.GetUnreadCountAsync(userId, ct) });
}
