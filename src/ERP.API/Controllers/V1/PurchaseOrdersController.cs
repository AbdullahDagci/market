using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Application.Features.Procurement.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/purchase-orders")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class PurchaseOrdersController(
    IPurchaseOrderService purchaseOrderService,
    IGoodsReceiptService goodsReceiptService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] PurchaseOrderFilterRequest filter, CancellationToken ct)
        => Ok(await purchaseOrderService.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await purchaseOrderService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseOrderRequest request, CancellationToken ct)
    {
        var result = await purchaseOrderService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePurchaseOrderRequest request, CancellationToken ct)
        => Ok(await purchaseOrderService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await purchaseOrderService.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
    {
        await purchaseOrderService.ApproveAsync(id, ct);
        return Ok();
    }

    [HttpPut("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, [FromBody] CancelPurchaseOrderRequest request, CancellationToken ct)
    {
        await purchaseOrderService.CancelAsync(id, request, ct);
        return Ok();
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> Lookup([FromQuery] string? search, CancellationToken ct)
        => Ok(await purchaseOrderService.LookupAsync(search, ct));

    // ── Goods Receipts (nested under PO) ──

    [HttpGet("~/api/v{version:apiVersion}/goods-receipts")]
    public async Task<IActionResult> GetAllReceipts([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, CancellationToken ct = default)
        => Ok(await goodsReceiptService.GetAllPagedAsync(pageNumber, pageSize, search, ct));


    [HttpGet("{id:guid}/receipts")]
    public async Task<IActionResult> GetReceipts(Guid id, [FromQuery] GoodsReceiptFilterRequest filter, CancellationToken ct)
        => Ok(await goodsReceiptService.GetByPurchaseOrderPagedAsync(id, filter, ct));

    [HttpPost("{id:guid}/receipts")]
    public async Task<IActionResult> CreateReceipt(Guid id, [FromBody] CreateGoodsReceiptRequest request, CancellationToken ct)
    {
        var result = await goodsReceiptService.CreateAsync(id, request, ct);
        return CreatedAtAction(nameof(GetReceiptById), new { id = result.Id }, result);
    }

    [HttpGet("~/api/v{version:apiVersion}/goods-receipts/{id:guid}")]
    public async Task<IActionResult> GetReceiptById(Guid id, CancellationToken ct)
    {
        var result = await goodsReceiptService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
