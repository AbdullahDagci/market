using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Application.Features.Catalog.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/variant-attributes")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class VariantAttributesController(IVariantAttributeService variantAttributeService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await variantAttributeService.GetAllAsync(ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVariantAttributeRequest request, CancellationToken ct)
    {
        var result = await variantAttributeService.CreateAsync(request, ct);
        return Created($"api/v1/variant-attributes/{result.Id}", result);
    }

    [HttpPost("{id:guid}/values")]
    public async Task<IActionResult> AddValue(Guid id, [FromBody] CreateVariantAttributeValueRequest request, CancellationToken ct)
    {
        var result = await variantAttributeService.AddValueAsync(id, request, ct);
        return Created($"api/v1/variant-attributes/{id}/values/{result.Id}", result);
    }
}
