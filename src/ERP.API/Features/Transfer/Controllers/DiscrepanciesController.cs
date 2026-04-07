using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/transfer-discrepancies")]
[ApiController]
[Authorize]
public class DiscrepanciesController(IDiscrepancyService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] DiscrepancyFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("{id:guid}/start-investigation")]
    public async Task<IActionResult> StartInvestigation(Guid id, CancellationToken ct)
    {
        await service.StartInvestigationAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/lines/{lineId:guid}/action")]
    public async Task<IActionResult> AddAction(Guid id, Guid lineId, [FromBody] AddDiscrepancyActionRequest request, CancellationToken ct)
    {
        var result = await service.AddActionAsync(id, lineId, request, ct);
        return CreatedAtAction(null, null, result);
    }

    [HttpPut("{id:guid}/resolve")]
    public async Task<IActionResult> Resolve(Guid id, [FromBody] ResolveDiscrepancyRequest request, CancellationToken ct)
    {
        await service.ResolveAsync(id, request, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/close")]
    public async Task<IActionResult> Close(Guid id, CancellationToken ct)
    {
        await service.CloseAsync(id, ct);
        return NoContent();
    }
}
