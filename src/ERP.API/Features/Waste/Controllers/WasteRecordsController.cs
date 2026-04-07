using Asp.Versioning;
using ERP.Application.Features.Waste.DTOs;
using ERP.Application.Features.Waste.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Waste.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/waste-records")]
[ApiController]
[Authorize]
public class WasteRecordsController(IWasteService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] WasteFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWasteRecordRequest request, CancellationToken ct)
    {
        var result = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPost("{id:guid}/items")]
    public async Task<IActionResult> AddItem(Guid id, [FromBody] AddWasteRecordItemRequest request, CancellationToken ct)
        => Ok(await service.AddItemAsync(id, request, ct));

    [HttpPost("{id:guid}/submit")]
    public async Task<IActionResult> Submit(Guid id, CancellationToken ct)
    {
        await service.SubmitAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
    {
        await service.ApproveAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/reject")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] string? reason, CancellationToken ct)
    {
        await service.RejectAsync(id, reason, ct);
        return NoContent();
    }
}
