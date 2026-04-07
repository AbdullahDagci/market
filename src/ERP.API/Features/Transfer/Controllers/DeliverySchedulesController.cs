using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/delivery-schedules")]
[ApiController]
[Authorize]
public class DeliverySchedulesController(IDeliveryScheduleService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? storeId, CancellationToken ct)
        => storeId.HasValue
            ? Ok(await service.GetByStoreAsync(storeId.Value, ct))
            : Ok(await service.GetAllAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateScheduleRequest request, CancellationToken ct)
    {
        var result = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateScheduleRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpGet("next-delivery/{storeId:guid}")]
    public async Task<IActionResult> GetNextDelivery(Guid storeId, CancellationToken ct)
    {
        var result = await service.GetNextDeliveryAsync(storeId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("{scheduleId:guid}/exceptions")]
    public async Task<IActionResult> AddException(Guid scheduleId, [FromBody] CreateScheduleExceptionRequest request, CancellationToken ct)
    {
        var result = await service.AddExceptionAsync(scheduleId, request, ct);
        return CreatedAtAction(nameof(GetById), new { id = scheduleId }, result);
    }

    [HttpDelete("{scheduleId:guid}/exceptions/{exceptionId:guid}")]
    public async Task<IActionResult> RemoveException(Guid scheduleId, Guid exceptionId, CancellationToken ct)
    {
        await service.RemoveExceptionAsync(scheduleId, exceptionId, ct);
        return NoContent();
    }
}
