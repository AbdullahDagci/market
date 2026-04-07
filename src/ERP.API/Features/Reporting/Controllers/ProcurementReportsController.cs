using Asp.Versioning;
using ERP.Application.Features.Reporting.DTOs;
using ERP.Application.Features.Reporting.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Reporting.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/reports/procurement")]
[ApiController]
[Authorize]
public class ProcurementReportsController(IProcurementReportService service) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> Summary([FromQuery] ProcurementReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSummaryAsync(filter, ct));

    [HttpGet("supplier-performance")]
    public async Task<IActionResult> SupplierPerformance([FromQuery] ProcurementReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSupplierPerformanceAsync(filter, ct));

    [HttpGet("spend-analysis")]
    public async Task<IActionResult> SpendAnalysis([FromQuery] ProcurementReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSpendAnalysisAsync(filter, ct));
}
