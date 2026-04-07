using Asp.Versioning;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Application.Features.SystemAudit.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.SystemAudit.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/background-jobs")]
[ApiController]
[Authorize]
public class BackgroundJobsController(IBackgroundJobService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await service.GetAllAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateBackgroundJobRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpPost("{id:guid}/trigger")]
    public async Task<IActionResult> Trigger(Guid id, CancellationToken ct)
    {
        await service.TriggerAsync(id, ct);
        return NoContent();
    }
}
