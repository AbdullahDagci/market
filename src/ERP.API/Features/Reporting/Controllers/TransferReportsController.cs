using Asp.Versioning;
using ERP.Application.Features.Reporting.DTOs;
using ERP.Application.Features.Reporting.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Reporting.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/reports/transfers")]
[ApiController]
[Authorize]
public class TransferReportsController(ITransferReportService service) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> Summary([FromQuery] TransferReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetSummaryAsync(filter, ct));

    [HttpGet("discrepancies")]
    public async Task<IActionResult> Discrepancies([FromQuery] TransferReportFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetDiscrepancyReportAsync(filter, ct));
}
