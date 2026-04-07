using Asp.Versioning;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Application.Features.Pricing.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Pricing.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/price-history")]
[ApiController]
[Authorize]
public class PriceHistoryController(IPriceHistoryService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] PriceHistoryFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));
}
