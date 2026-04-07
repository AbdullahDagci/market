using Asp.Versioning;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/transfers")]
[ApiController]
[Authorize]
public class TransferDashboardController(ITransferDashboardService service) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard(CancellationToken ct)
        => Ok(await service.GetDashboardAsync(ct));
}
