using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/inventory")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class InventoryController(
    IInventoryService inventoryService,
    IInventoryAlertService alertService,
    ILotService lotService,
    IReorderService reorderService,
    IInternalTransferService internalTransferService,
    IConsignmentService consignmentService,
    IInventoryReservationService reservationService,
    ITransitService transitService) : ControllerBase
{
    // ── Balances ──

    [HttpGet("balances")]
    public async Task<IActionResult> GetBalances([FromQuery] BalanceFilterRequest filter, CancellationToken ct)
        => Ok(await inventoryService.GetBalancesPagedAsync(filter, ct));

    [HttpGet("balances/by-product/{productId:guid}")]
    public async Task<IActionResult> GetBalancesByProduct(Guid productId, CancellationToken ct)
        => Ok(await inventoryService.GetBalancesByProductAsync(productId, ct));

    [HttpGet("balances/valuation")]
    public async Task<IActionResult> GetValuation([FromQuery] ValuationFilterRequest filter, CancellationToken ct)
        => Ok(await inventoryService.GetValuationAsync(filter, ct));

    // ── Movements ──

    [HttpGet("movements")]
    public async Task<IActionResult> GetMovements([FromQuery] MovementFilterRequest filter, CancellationToken ct)
        => Ok(await inventoryService.GetMovementsPagedAsync(filter, ct));

    [HttpGet("movements/{id:guid}")]
    public async Task<IActionResult> GetMovementById(Guid id, CancellationToken ct)
    {
        var result = await inventoryService.GetMovementByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("movements")]
    public async Task<IActionResult> CreateMovement([FromBody] CreateMovementRequest request, CancellationToken ct)
    {
        var result = await inventoryService.CreateMovementAsync(request, ct);
        return CreatedAtAction(nameof(GetMovementById), new { id = result.Id }, result);
    }

    // ── Cost History ──

    [HttpGet("cost-history")]
    public async Task<IActionResult> GetCostHistory([FromQuery] CostHistoryFilterRequest filter, CancellationToken ct)
        => Ok(await inventoryService.GetCostHistoryPagedAsync(filter, ct));

    // ── Lots ──

    [HttpGet("lots")]
    public async Task<IActionResult> GetLots([FromQuery] LotFilterRequest filter, CancellationToken ct)
        => Ok(await lotService.GetLotsPagedAsync(filter, ct));

    [HttpGet("lots/expiring")]
    public async Task<IActionResult> GetExpiringLots([FromQuery] int daysUntilExpiry = 30, CancellationToken ct = default)
        => Ok(await lotService.GetExpiringLotsAsync(daysUntilExpiry, ct));

    [HttpPut("lots/{id:guid}/status")]
    public async Task<IActionResult> UpdateLotStatus(Guid id, [FromBody] UpdateLotStatusRequest request, CancellationToken ct)
        => Ok(await lotService.UpdateLotStatusAsync(id, request, ct));

    // ── Transit ──

    [HttpGet("transit")]
    public async Task<IActionResult> GetTransit([FromQuery] TransitFilterRequest filter, CancellationToken ct)
        => Ok(await transitService.GetPagedAsync(filter, ct));

    [HttpGet("transit/summary")]
    public async Task<IActionResult> GetTransitSummary(CancellationToken ct)
        => Ok(await transitService.GetSummaryAsync(ct));

    // ── Internal Transfers ──

    [HttpGet("internal-transfers")]
    public async Task<IActionResult> GetInternalTransfers([FromQuery] InternalTransferFilterRequest filter, CancellationToken ct)
        => Ok(await internalTransferService.GetPagedAsync(filter, ct));

    [HttpGet("internal-transfers/{id:guid}")]
    public async Task<IActionResult> GetInternalTransferById(Guid id, CancellationToken ct)
    {
        var result = await internalTransferService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("internal-transfers")]
    public async Task<IActionResult> CreateInternalTransfer([FromBody] CreateInternalTransferRequest request, CancellationToken ct)
    {
        var result = await internalTransferService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetInternalTransferById), new { id = result.Id }, result);
    }

    [HttpPut("internal-transfers/{id:guid}/complete")]
    public async Task<IActionResult> CompleteInternalTransfer(Guid id, CancellationToken ct)
        => Ok(await internalTransferService.CompleteAsync(id, ct));

    // ── Opening Stock ──

    [HttpPost("opening-stock")]
    public async Task<IActionResult> CreateOpeningStock([FromBody] OpeningStockRequest request, CancellationToken ct)
    {
        var result = await inventoryService.CreateOpeningStockAsync(request, ct);
        return CreatedAtAction(nameof(GetMovementById), new { id = result.Id }, result);
    }

    // ── Consignment ──

    [HttpGet("consignment")]
    public async Task<IActionResult> GetConsignment([FromQuery] ConsignmentFilterRequest filter, CancellationToken ct)
        => Ok(await consignmentService.GetPagedAsync(filter, ct));

    [HttpPost("consignment")]
    public async Task<IActionResult> CreateConsignment([FromBody] CreateConsignmentRequest request, CancellationToken ct)
    {
        var result = await consignmentService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetConsignment), result);
    }

    [HttpPost("consignment/{id:guid}/return")]
    public async Task<IActionResult> ReturnConsignment(Guid id, [FromBody] ConsignmentReturnRequest request, CancellationToken ct)
    {
        await consignmentService.ReturnAsync(id, request, ct);
        return Ok();
    }

    [HttpGet("consignment/{id:guid}/movements")]
    public async Task<IActionResult> GetConsignmentMovements(Guid id, CancellationToken ct)
        => Ok(await consignmentService.GetMovementsAsync(id, ct));

    // ── Reservations ──

    [HttpGet("reservations")]
    public async Task<IActionResult> GetReservations([FromQuery] ReservationFilterRequest filter, CancellationToken ct)
        => Ok(await reservationService.GetPagedAsync(filter, ct));

    [HttpPost("reservations/{id:guid}/release")]
    public async Task<IActionResult> ReleaseReservation(Guid id, CancellationToken ct)
    {
        await reservationService.ReleaseAsync(id, ct);
        return Ok();
    }

    // ── Alerts ──

    [HttpGet("alerts")]
    public async Task<IActionResult> GetAlerts([FromQuery] AlertFilterRequest filter, CancellationToken ct)
        => Ok(await alertService.GetAlertsPagedAsync(filter, ct));

    [HttpGet("alerts/summary")]
    public async Task<IActionResult> GetAlertSummary(CancellationToken ct)
        => Ok(await alertService.GetAlertSummaryAsync(ct));

    [HttpPut("alerts/{id:guid}/read")]
    public async Task<IActionResult> MarkAlertAsRead(Guid id, CancellationToken ct)
    {
        await alertService.MarkAsReadAsync(id, ct);
        return Ok();
    }

    [HttpPut("alerts/{id:guid}/resolve")]
    public async Task<IActionResult> MarkAlertAsResolved(Guid id, CancellationToken ct)
    {
        await alertService.MarkAsResolvedAsync(id, ct);
        return Ok();
    }

    // ── Reorder Suggestions ──

    [HttpGet("reorder-suggestions")]
    public async Task<IActionResult> GetReorderSuggestions([FromQuery] ReorderFilterRequest filter, CancellationToken ct)
        => Ok(await reorderService.GetSuggestionsPagedAsync(filter, ct));

    [HttpPost("reorder-suggestions/convert")]
    public async Task<IActionResult> ConvertSuggestions([FromBody] ConvertSuggestionsRequest request, CancellationToken ct)
    {
        await reorderService.ConvertToRequestAsync(request, ct);
        return Ok();
    }

    [HttpPut("reorder-suggestions/{id:guid}/dismiss")]
    public async Task<IActionResult> DismissSuggestion(Guid id, CancellationToken ct)
    {
        await reorderService.DismissAsync(id, ct);
        return Ok();
    }
}
