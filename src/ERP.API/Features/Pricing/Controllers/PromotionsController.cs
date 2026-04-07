using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Application.Features.Pricing.Services;
using ERP.Domain.Features.Pricing.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Pricing.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/promotions")]
[ApiController]
[Authorize]
public class PromotionsController(IPromotionService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] PagedRequest request, [FromQuery] PromotionStatus? status, CancellationToken ct)
        => Ok(await service.GetPagedAsync(request, status, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePromotionRequest request, CancellationToken ct)
    {
        var result = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePromotionRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpPost("{id:guid}/activate")]
    public async Task<IActionResult> Activate(Guid id, CancellationToken ct)
    {
        await service.ActivateAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        await service.CancelAsync(id, ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/rules")]
    public async Task<IActionResult> AddRule(Guid id, [FromBody] CreatePromotionRuleRequest request, CancellationToken ct)
        => Ok(await service.AddRuleAsync(id, request, ct));

    [HttpDelete("{id:guid}/rules/{ruleId:guid}")]
    public async Task<IActionResult> RemoveRule(Guid id, Guid ruleId, CancellationToken ct)
    {
        await service.RemoveRuleAsync(id, ruleId, ct);
        return NoContent();
    }
}
