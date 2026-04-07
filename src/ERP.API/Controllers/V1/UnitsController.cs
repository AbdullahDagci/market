using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Application.Features.Catalog.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/product-units")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class UnitsController(IProductUnitService unitService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await unitService.GetPagedAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await unitService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> GetLookup(CancellationToken ct)
        => Ok(await unitService.GetLookupAsync(ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductUnitRequest request, CancellationToken ct)
    {
        var result = await unitService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductUnitRequest request, CancellationToken ct)
        => Ok(await unitService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await unitService.DeleteAsync(id, ct);
        return NoContent();
    }
}
