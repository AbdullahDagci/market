using Microsoft.AspNetCore.RateLimiting;
using ERP.Application.Common;
using ERP.Application.Features.Warehouses.DTOs;
using ERP.Application.Features.Warehouses.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class WarehousesController(IWarehouseService warehouseService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<WarehouseListResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await warehouseService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<WarehouseResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await warehouseService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<WarehouseResponse>> Create(CreateWarehouseRequest request, CancellationToken ct)
    {
        var result = await warehouseService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<WarehouseResponse>> Update(Guid id, UpdateWarehouseRequest request, CancellationToken ct)
        => Ok(await warehouseService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await warehouseService.DeleteAsync(id, ct);
        return NoContent();
    }

    // Zones
    [HttpPost("{warehouseId:guid}/zones")]
    public async Task<ActionResult<WarehouseZoneResponse>> AddZone(Guid warehouseId, CreateWarehouseZoneRequest request, CancellationToken ct)
        => Created("", await warehouseService.AddZoneAsync(warehouseId, request, ct));

    [HttpPut("{warehouseId:guid}/zones/{zoneId:guid}")]
    public async Task<ActionResult<WarehouseZoneResponse>> UpdateZone(Guid warehouseId, Guid zoneId, UpdateWarehouseZoneRequest request, CancellationToken ct)
        => Ok(await warehouseService.UpdateZoneAsync(warehouseId, zoneId, request, ct));

    [HttpDelete("{warehouseId:guid}/zones/{zoneId:guid}")]
    public async Task<IActionResult> DeleteZone(Guid warehouseId, Guid zoneId, CancellationToken ct)
    {
        await warehouseService.DeleteZoneAsync(warehouseId, zoneId, ct);
        return NoContent();
    }

    // Locations
    [HttpPost("{warehouseId:guid}/zones/{zoneId:guid}/locations")]
    public async Task<ActionResult<WarehouseLocationResponse>> AddLocation(Guid warehouseId, Guid zoneId, CreateWarehouseLocationRequest request, CancellationToken ct)
        => Created("", await warehouseService.AddLocationAsync(warehouseId, zoneId, request, ct));

    [HttpPut("{warehouseId:guid}/zones/{zoneId:guid}/locations/{locationId:guid}")]
    public async Task<ActionResult<WarehouseLocationResponse>> UpdateLocation(Guid warehouseId, Guid zoneId, Guid locationId, UpdateWarehouseLocationRequest request, CancellationToken ct)
        => Ok(await warehouseService.UpdateLocationAsync(warehouseId, zoneId, locationId, request, ct));

    [HttpDelete("{warehouseId:guid}/zones/{zoneId:guid}/locations/{locationId:guid}")]
    public async Task<IActionResult> DeleteLocation(Guid warehouseId, Guid zoneId, Guid locationId, CancellationToken ct)
    {
        await warehouseService.DeleteLocationAsync(warehouseId, zoneId, locationId, ct);
        return NoContent();
    }
}
