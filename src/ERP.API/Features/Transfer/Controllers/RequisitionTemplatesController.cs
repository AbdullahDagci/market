using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/requisition-templates")]
[ApiController]
[Authorize]
public class RequisitionTemplatesController(IRequisitionTemplateService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] TemplateFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTemplateRequest request, CancellationToken ct)
    {
        var result = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTemplateRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/create-requisition")]
    public async Task<IActionResult> CreateRequisition(Guid id, CancellationToken ct)
    {
        var result = await service.CreateRequisitionFromTemplateAsync(id, ct);
        return CreatedAtAction(null, null, result);
    }
}
