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
public class OkcDevicesController(IOkcDeviceService okcDeviceService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<OkcDeviceListResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await okcDeviceService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OkcDeviceResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await okcDeviceService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<OkcDeviceResponse>> Create(CreateOkcDeviceRequest request, CancellationToken ct)
    {
        var result = await okcDeviceService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<OkcDeviceResponse>> Update(Guid id, UpdateOkcDeviceRequest request, CancellationToken ct)
        => Ok(await okcDeviceService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await okcDeviceService.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<ActionResult<OkcDeviceResponse>> ChangeStatus(Guid id, ChangeOkcDeviceStatusRequest request, CancellationToken ct)
        => Ok(await okcDeviceService.ChangeStatusAsync(id, request.Status, ct));

    [HttpPost("{deviceId:guid}/z-reports")]
    public async Task<ActionResult<ZReportResponse>> AddZReport(Guid deviceId, CreateZReportRequest request, CancellationToken ct)
        => Created("", await okcDeviceService.AddZReportAsync(deviceId, request, ct));

    [HttpGet("{deviceId:guid}/z-reports")]
    public async Task<ActionResult<List<ZReportResponse>>> GetZReports(Guid deviceId, CancellationToken ct)
        => Ok(await okcDeviceService.GetZReportsAsync(deviceId, ct));
}
