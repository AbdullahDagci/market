using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/transfer-orders")]
[ApiController]
[Authorize]
public class TransferOrdersController(
    ITransferOrderService orderService,
    ITransferShipmentService shipmentService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] TransferOrderFilterRequest filter, CancellationToken ct)
        => Ok(await orderService.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await orderService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTransferOrderRequest request, CancellationToken ct)
    {
        var result = await orderService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTransferOrderRequest request, CancellationToken ct)
        => Ok(await orderService.UpdateAsync(id, request, ct));

    [HttpPut("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
    {
        await orderService.ApproveAsync(id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, [FromQuery] string? reason, CancellationToken ct)
    {
        await orderService.CancelAsync(id, reason, ct);
        return NoContent();
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> Lookup([FromQuery] string? search, CancellationToken ct)
        => Ok(await orderService.LookupAsync(search, ct));

    // ── Shipments (nested under transfer orders) ──

    [HttpPost("{id:guid}/shipments")]
    public async Task<IActionResult> CreateShipment(Guid id, [FromBody] CreateShipmentRequest request, CancellationToken ct)
    {
        var result = await shipmentService.CreateAsync(id, request, ct);
        return CreatedAtAction(null, null, result);
    }
}
