using Asp.Versioning;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Application.Features.SystemAudit.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.SystemAudit.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/audit-logs")]
[ApiController]
[Authorize]
public class AuditLogsController(IAuditLogService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] AuditLogFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));
}
