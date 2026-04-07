using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Application.Features.Pricing.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Pricing.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/price-labels")]
[ApiController]
[Authorize]
public class PriceLabelsController(IPriceLabelService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetBatches([FromQuery] Guid? storeId, [FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await service.GetBatchesAsync(storeId, request, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetBatchById(Guid id, CancellationToken ct)
    {
        var result = await service.GetBatchByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> GenerateBatch([FromBody] GenerateLabelBatchRequest request, CancellationToken ct)
    {
        var result = await service.GenerateBatchAsync(request, ct);
        return CreatedAtAction(nameof(GetBatchById), new { id = result.Id }, result);
    }

    [HttpPost("{batchId:guid}/items/{itemId:guid}/print")]
    public async Task<IActionResult> MarkItemPrinted(Guid batchId, Guid itemId, CancellationToken ct)
    {
        await service.MarkItemPrintedAsync(batchId, itemId, ct);
        return NoContent();
    }
}
