using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Application.Features.Procurement.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/rfqs")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class RfqController(IRfqService rfqService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] RfqFilterRequest filter, CancellationToken ct)
        => Ok(await rfqService.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await rfqService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRfqRequest request, CancellationToken ct)
    {
        var result = await rfqService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateRfqRequest request, CancellationToken ct)
        => Ok(await rfqService.UpdateAsync(id, request, ct));

    [HttpPut("{id:guid}/send")]
    public async Task<IActionResult> Send(Guid id, CancellationToken ct)
    {
        await rfqService.SendAsync(id, ct);
        return Ok();
    }

    [HttpPut("{id:guid}/close")]
    public async Task<IActionResult> Close(Guid id, CancellationToken ct)
    {
        await rfqService.CloseAsync(id, ct);
        return Ok();
    }

    [HttpPost("{id:guid}/suppliers/{supplierId:guid}/response")]
    public async Task<IActionResult> CreateResponse(Guid id, Guid supplierId, [FromBody] CreateQuotationResponseRequest request, CancellationToken ct)
    {
        var result = await rfqService.CreateResponseAsync(id, supplierId, request, ct);
        return CreatedAtAction(nameof(GetById), new { id }, result);
    }

    [HttpPut("~/api/v{version:apiVersion}/quotation-responses/{id:guid}")]
    public async Task<IActionResult> UpdateResponse(Guid id, [FromBody] CreateQuotationResponseRequest request, CancellationToken ct)
        => Ok(await rfqService.UpdateResponseAsync(id, request, ct));

    [HttpGet("{id:guid}/comparison")]
    public async Task<IActionResult> GetComparison(Guid id, CancellationToken ct)
        => Ok(await rfqService.GetComparisonAsync(id, ct));

    [HttpPost("{id:guid}/evaluate")]
    public async Task<IActionResult> Evaluate(Guid id, [FromBody] CreateQuotationEvaluationRequest request, CancellationToken ct)
    {
        var result = await rfqService.EvaluateAsync(id, request, ct);
        return CreatedAtAction(nameof(GetEvaluation), new { id }, result);
    }

    [HttpGet("{id:guid}/evaluation")]
    public async Task<IActionResult> GetEvaluation(Guid id, CancellationToken ct)
    {
        var result = await rfqService.GetEvaluationAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("{id:guid}/create-po-from-evaluation")]
    public async Task<IActionResult> CreatePosFromEvaluation(Guid id, [FromQuery] Guid warehouseId, CancellationToken ct)
    {
        var result = await rfqService.CreatePosFromEvaluationAsync(id, warehouseId, ct);
        return CreatedAtAction(nameof(GetById), new { id }, result);
    }
}
