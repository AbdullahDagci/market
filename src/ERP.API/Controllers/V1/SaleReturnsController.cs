using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Sales.DTOs;
using ERP.Application.Features.Sales.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/sale-returns")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class SaleReturnsController(ISaleReturnService saleReturnService) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSaleReturnRequest request, CancellationToken ct)
    {
        var result = await saleReturnService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPost("{id:guid}/complete")]
    public async Task<IActionResult> Complete(Guid id, CancellationToken ct)
        => Ok(await saleReturnService.CompleteAsync(id, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await saleReturnService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
