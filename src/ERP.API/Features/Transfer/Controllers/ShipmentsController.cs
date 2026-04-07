using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/transfer-shipments")]
[ApiController]
[Authorize]
public class ShipmentsController(
    ITransferShipmentService shipmentService,
    ITransferReceiptService receiptService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, CancellationToken ct = default)
    {
        var result = await shipmentService.GetPagedAsync(pageNumber, pageSize, search, ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await shipmentService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    // ── Receipts (nested under shipments) ──

    [HttpPost("{shipmentId:guid}/receipts")]
    public async Task<IActionResult> CreateReceipt(Guid shipmentId, [FromBody] CreateReceiptRequest request, CancellationToken ct)
    {
        var result = await receiptService.CreateAsync(shipmentId, request, ct);
        return CreatedAtAction(null, null, result);
    }
}
