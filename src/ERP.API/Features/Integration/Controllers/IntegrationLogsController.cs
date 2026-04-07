using Asp.Versioning;
using ERP.Application.Features.Integration.DTOs;
using ERP.Application.Features.Integration.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Integration.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/integration-logs")]
[ApiController]
[Authorize]
public class IntegrationLogsController(IIntegrationLogService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] IntegrationLogFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
