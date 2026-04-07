using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Application.Features.Catalog.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/product-tags")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class ProductTagsController(IProductTagService productTagService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await productTagService.GetAllAsync(ct));

    [HttpGet("lookup")]
    public async Task<IActionResult> GetLookup(CancellationToken ct)
        => Ok(await productTagService.GetLookupAsync(ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductTagRequest request, CancellationToken ct)
    {
        var result = await productTagService.CreateAsync(request, ct);
        return Created($"api/v1/product-tags/{result.Id}", result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductTagRequest request, CancellationToken ct)
        => Ok(await productTagService.UpdateAsync(id, request, ct));
}
