using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Suppliers.DTOs;
using ERP.Application.Features.Suppliers.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Supplier.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/suppliers")]
[ApiController]
[Authorize]
public class SupplierPerformanceController(ISupplierPerformanceService performanceService) : ControllerBase
{
    [HttpGet("{supplierId:guid}/performance")]
    public async Task<IActionResult> GetPerformance(Guid supplierId, [FromQuery] int months = 12, CancellationToken ct = default)
        => Ok(await performanceService.GetPerformanceAsync(supplierId, months, ct));

    [HttpGet("{supplierId:guid}/performance-logs")]
    public async Task<IActionResult> GetPerformanceLogs(Guid supplierId, [FromQuery] PagedRequest request, CancellationToken ct = default)
        => Ok(await performanceService.GetPerformanceLogsAsync(supplierId, request, ct));

    [HttpGet("performance-ranking")]
    public async Task<IActionResult> GetRanking(CancellationToken ct = default)
        => Ok(await performanceService.GetRankingAsync(ct));

    [HttpPost("{supplierId:guid}/performance/recalculate")]
    public async Task<IActionResult> Recalculate(Guid supplierId, [FromBody] RecalculatePerformanceRequest request, CancellationToken ct = default)
        => Ok(await performanceService.RecalculateAsync(supplierId, request.Period, ct));

    [HttpGet("suggest")]
    public async Task<IActionResult> SuggestSupplier([FromQuery] Guid productId, CancellationToken ct = default)
        => Ok(await performanceService.SuggestSupplierAsync(productId, ct));
}
