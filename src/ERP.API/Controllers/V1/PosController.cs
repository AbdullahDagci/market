using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Sales.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/pos")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class PosController(IPosLookupService posLookupService) : ControllerBase
{
    [HttpGet("product-lookup")]
    public async Task<IActionResult> ProductLookup([FromQuery] string barcode, [FromQuery] Guid storeId, CancellationToken ct)
    {
        var result = await posLookupService.LookupByBarcodeAsync(barcode, storeId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("product-lookup/search")]
    public async Task<IActionResult> SearchProducts([FromQuery] string q, CancellationToken ct)
    {
        var results = await posLookupService.SearchAsync(q, ct);
        return Ok(results);
    }

    [HttpGet("quick-products")]
    public async Task<IActionResult> GetQuickProducts([FromQuery] Guid? categoryId, CancellationToken ct)
    {
        var results = await posLookupService.GetQuickProductsAsync(categoryId, ct);
        return Ok(results);
    }
}
