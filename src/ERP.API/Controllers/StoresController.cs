using Microsoft.AspNetCore.RateLimiting;
using ERP.Application.Common;
using ERP.Application.Features.Stores.DTOs;
using ERP.Application.Features.Stores.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class StoresController(IStoreService storeService) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<PagedResult<StoreListResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await storeService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<StoreResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await storeService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<StoreResponse>> Create(CreateStoreRequest request, CancellationToken ct)
    {
        var result = await storeService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<StoreResponse>> Update(Guid id, UpdateStoreRequest request, CancellationToken ct)
        => Ok(await storeService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await storeService.DeleteAsync(id, ct);
        return NoContent();
    }

    // Cash Registers
    [HttpGet("{storeId:guid}/cash-registers")]
    [AllowAnonymous]
    public async Task<ActionResult<List<StoreCashRegisterResponse>>> GetCashRegisters(Guid storeId, CancellationToken ct)
    {
        var store = await storeService.GetByIdAsync(storeId, ct);
        return Ok(store.CashRegisters ?? []);
    }

    [HttpPost("{storeId:guid}/cash-registers")]
    public async Task<ActionResult<StoreCashRegisterResponse>> AddCashRegister(Guid storeId, CreateStoreCashRegisterRequest request, CancellationToken ct)
        => Created("", await storeService.AddCashRegisterAsync(storeId, request, ct));

    [HttpPut("{storeId:guid}/cash-registers/{registerId:guid}")]
    public async Task<ActionResult<StoreCashRegisterResponse>> UpdateCashRegister(Guid storeId, Guid registerId, UpdateStoreCashRegisterRequest request, CancellationToken ct)
        => Ok(await storeService.UpdateCashRegisterAsync(storeId, registerId, request, ct));

    [HttpDelete("{storeId:guid}/cash-registers/{registerId:guid}")]
    public async Task<IActionResult> DeleteCashRegister(Guid storeId, Guid registerId, CancellationToken ct)
    {
        await storeService.DeleteCashRegisterAsync(storeId, registerId, ct);
        return NoContent();
    }

    // Sections
    [HttpPost("{storeId:guid}/sections")]
    public async Task<ActionResult<StoreSectionResponse>> AddSection(Guid storeId, CreateStoreSectionRequest request, CancellationToken ct)
        => Created("", await storeService.AddSectionAsync(storeId, request, ct));

    [HttpPut("{storeId:guid}/sections/{sectionId:guid}")]
    public async Task<ActionResult<StoreSectionResponse>> UpdateSection(Guid storeId, Guid sectionId, UpdateStoreSectionRequest request, CancellationToken ct)
        => Ok(await storeService.UpdateSectionAsync(storeId, sectionId, request, ct));

    [HttpDelete("{storeId:guid}/sections/{sectionId:guid}")]
    public async Task<IActionResult> DeleteSection(Guid storeId, Guid sectionId, CancellationToken ct)
    {
        await storeService.DeleteSectionAsync(storeId, sectionId, ct);
        return NoContent();
    }
}
