using Asp.Versioning;
using ERP.Application.Features.Reporting.DTOs;
using ERP.Application.Features.Reporting.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Reporting.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/reports/sales")]
[ApiController]
[Authorize]
public class SalesReportsController(ISalesReportService service) : ControllerBase
{
    [HttpGet("daily-by-store")]
    public async Task<IActionResult> DailySalesByStore([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetDailySalesByStoreAsync(filter, ct));

    [HttpGet("by-product")]
    public async Task<IActionResult> SalesByProduct([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSalesByProductAsync(filter, ct));

    [HttpGet("by-category")]
    public async Task<IActionResult> SalesByCategory([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSalesByCategoryAsync(filter, ct));

    [HttpGet("cashier-performance")]
    public async Task<IActionResult> CashierPerformance([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetCashierPerformanceAsync(filter, ct));

    [HttpGet("payment-methods")]
    public async Task<IActionResult> PaymentMethods([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPaymentMethodDistributionAsync(filter, ct));

    [HttpGet("hourly-density")]
    public async Task<IActionResult> HourlyDensity([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetHourlyDensityAsync(filter, ct));

    [HttpGet("profitability")]
    public async Task<IActionResult> Profitability([FromQuery] SalesReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetProfitabilityAsync(filter, ct));
}
