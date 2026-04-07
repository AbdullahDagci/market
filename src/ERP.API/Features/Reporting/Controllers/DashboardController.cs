using Asp.Versioning;
using ERP.Application.Features.Reporting.DTOs;
using ERP.Application.Features.Reporting.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Reporting.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/dashboard")]
[ApiController]
[Authorize]
public class DashboardController(IDashboardService service) : ControllerBase
{
    [HttpGet("kpi")]
    public async Task<IActionResult> GetKpiCards([FromQuery] DashboardFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetKpiCardsAsync(filter, ct));

    [HttpGet("sales-trend")]
    public async Task<IActionResult> GetSalesTrend([FromQuery] DashboardFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSalesTrendAsync(filter, ct));

    [HttpGet("hourly-sales")]
    public async Task<IActionResult> GetHourlySales([FromQuery] DashboardFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetHourlySalesAsync(filter, ct));

    [HttpGet("payment-distribution")]
    public async Task<IActionResult> GetPaymentDistribution([FromQuery] DashboardFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPaymentDistributionAsync(filter, ct));

    [HttpGet("category-sales")]
    public async Task<IActionResult> GetCategorySales([FromQuery] DashboardFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetCategorySalesAsync(filter, ct));

    [HttpGet("recent-sales")]
    public async Task<IActionResult> GetRecentSales([FromQuery] DashboardFilterRequest filter, [FromQuery] int count = 10, CancellationToken ct = default)
        => Ok(await service.GetRecentSalesAsync(filter, count, ct));

    [HttpGet("critical-alerts")]
    public async Task<IActionResult> GetCriticalAlerts(CancellationToken ct)
        => Ok(await service.GetCriticalAlertsAsync(ct));
}
