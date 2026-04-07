using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Application.Features.Pricing.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Pricing.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/price-lists")]
[ApiController]
[Authorize]
public class PriceListsController(IPriceListService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await service.GetPagedAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePriceListRequest request, CancellationToken ct)
    {
        var result = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePriceListRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/items")]
    public async Task<IActionResult> AddItem(Guid id, [FromBody] CreatePriceListItemRequest request, CancellationToken ct)
        => Ok(await service.AddItemAsync(id, request, ct));

    [HttpPut("{id:guid}/items/{itemId:guid}")]
    public async Task<IActionResult> UpdateItem(Guid id, Guid itemId, [FromBody] UpdatePriceListItemRequest request, CancellationToken ct)
        => Ok(await service.UpdateItemAsync(id, itemId, request, ct));

    [HttpDelete("{id:guid}/items/{itemId:guid}")]
    public async Task<IActionResult> RemoveItem(Guid id, Guid itemId, CancellationToken ct)
    {
        await service.RemoveItemAsync(id, itemId, ct);
        return NoContent();
    }
}
