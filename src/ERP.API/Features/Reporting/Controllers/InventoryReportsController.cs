using Asp.Versioning;
using ERP.Application.Features.Reporting.DTOs;
using ERP.Application.Features.Reporting.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Reporting.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/reports/inventory")]
[ApiController]
[Authorize]
public class InventoryReportsController(IInventoryReportService service) : ControllerBase
{
    [HttpGet("stock-status")]
    public async Task<IActionResult> StockStatus([FromQuery] InventoryReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetStockStatusAsync(filter, ct));

    [HttpGet("valuation")]
    public async Task<IActionResult> Valuation([FromQuery] InventoryReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetValuationAsync(filter, ct));

    [HttpGet("abc-analysis")]
    public async Task<IActionResult> AbcAnalysis([FromQuery] InventoryReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetAbcAnalysisAsync(filter, ct));

    [HttpGet("critical-stock")]
    public async Task<IActionResult> CriticalStock([FromQuery] InventoryReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetCriticalStockAsync(filter, ct));

    [HttpGet("expiry")]
    public async Task<IActionResult> ExpiryReport([FromQuery] InventoryReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetExpiryReportAsync(filter, ct));

    [HttpGet("dead-stock")]
    public async Task<IActionResult> DeadStock([FromQuery] InventoryReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetDeadStockAsync(filter, ct));
}
