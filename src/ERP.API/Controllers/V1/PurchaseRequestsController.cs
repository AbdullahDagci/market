using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Application.Features.Procurement.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/purchase-requests")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class PurchaseRequestsController(
    IPurchaseRequestService purchaseRequestService,
    IPurchaseOrderService purchaseOrderService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] PurchaseRequestFilterRequest filter, CancellationToken ct)
        => Ok(await purchaseRequestService.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await purchaseRequestService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseRequestRequest request, CancellationToken ct)
    {
        var result = await purchaseRequestService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePurchaseRequestRequest request, CancellationToken ct)
        => Ok(await purchaseRequestService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await purchaseRequestService.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/submit")]
    public async Task<IActionResult> Submit(Guid id, CancellationToken ct)
    {
        await purchaseRequestService.SubmitAsync(id, ct);
        return Ok();
    }

    [HttpPut("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
    {
        await purchaseRequestService.ApproveAsync(id, ct);
        return Ok();
    }

    [HttpPut("{id:guid}/reject")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectPurchaseRequestRequest request, CancellationToken ct)
    {
        await purchaseRequestService.RejectAsync(id, request, ct);
        return Ok();
    }

    [HttpPost("{id:guid}/convert-to-rfq")]
    public async Task<IActionResult> ConvertToRfq(Guid id, CancellationToken ct)
    {
        var result = await purchaseRequestService.ConvertToRfqAsync(id, ct);
        return CreatedAtAction(nameof(RfqController.GetById), "Rfq", new { id = result.Id }, result);
    }

    [HttpPost("{id:guid}/convert-to-po")]
    public async Task<IActionResult> ConvertToPo(Guid id, [FromBody] CreatePurchaseOrderRequest request, CancellationToken ct)
    {
        request.PurchaseRequestId = id;
        var result = await purchaseOrderService.CreateAsync(request, ct);
        // Mark PR as converted
        await purchaseRequestService.ConvertToPoAsync(id, request, ct);
        return CreatedAtAction(nameof(PurchaseOrdersController.GetById), "PurchaseOrders", new { id = result.Id }, result);
    }
}
