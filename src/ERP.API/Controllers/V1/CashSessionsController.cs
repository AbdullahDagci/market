using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Sales.DTOs;
using ERP.Application.Features.Sales.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/cash-sessions")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class CashSessionsController(ICashSessionService cashSessionService) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Open([FromBody] OpenCashSessionRequest request, CancellationToken ct)
    {
        var result = await cashSessionService.OpenAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}/close")]
    public async Task<IActionResult> Close(Guid id, [FromBody] CloseCashSessionRequest request, CancellationToken ct)
        => Ok(await cashSessionService.CloseAsync(id, request, ct));

    [HttpGet("active")]
    public async Task<IActionResult> GetActive([FromQuery] Guid storeId, [FromQuery] Guid registerId, CancellationToken ct)
    {
        var result = await cashSessionService.GetActiveAsync(storeId, registerId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await cashSessionService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
