using Asp.Versioning;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/store-requisitions")]
[ApiController]
[Authorize]
public class StoreRequisitionsController(IStoreRequisitionService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] RequisitionFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStoreRequisitionRequest request, CancellationToken ct)
    {
        var result = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateStoreRequisitionRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(id, request, ct));

    [HttpPut("{id:guid}/submit")]
    public async Task<IActionResult> Submit(Guid id, CancellationToken ct)
    {
        await service.SubmitAsync(id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, [FromBody] ApproveRequisitionRequest request, CancellationToken ct)
    {
        await service.ApproveAsync(id, request, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/reject")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectRequisitionRequest request, CancellationToken ct)
    {
        await service.RejectAsync(id, request, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        await service.CancelAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/create-transfer")]
    public async Task<IActionResult> CreateTransfer(Guid id, CancellationToken ct)
    {
        var result = await service.CreateTransferFromRequisitionAsync(id, ct);
        return CreatedAtAction(null, null, result);
    }
}
