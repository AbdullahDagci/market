using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/waybills")]
[ApiController]
[Authorize]
public class WaybillsController(IWaybillService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] WaybillFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateWaybillRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpPut("{id:guid}/print")]
    public async Task<IActionResult> Print(Guid id, CancellationToken ct)
    {
        await service.PrintAsync(id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/mark-in-transit")]
    public async Task<IActionResult> MarkInTransit(Guid id, CancellationToken ct)
    {
        await service.MarkInTransitAsync(id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        await service.CancelAsync(id, ct);
        return NoContent();
    }

    [HttpGet("{id:guid}/print-data")]
    public async Task<IActionResult> GetPrintData(Guid id, CancellationToken ct)
    {
        var result = await service.GetPrintDataAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
