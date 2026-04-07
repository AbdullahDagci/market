using Microsoft.AspNetCore.RateLimiting;
using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;
using ERP.Application.Features.Customers.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class CardCategoriesController(ICardCategoryService cardCategoryService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<CardCategoryResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await cardCategoryService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CardCategoryResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await cardCategoryService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<CardCategoryResponse>> Create(CreateCardCategoryRequest request, CancellationToken ct)
    {
        var result = await cardCategoryService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CardCategoryResponse>> Update(Guid id, UpdateCardCategoryRequest request, CancellationToken ct)
        => Ok(await cardCategoryService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await cardCategoryService.DeleteAsync(id, ct);
        return NoContent();
    }
}
