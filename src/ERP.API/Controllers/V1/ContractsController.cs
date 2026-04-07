using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Application.Features.Procurement.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/purchase-contracts")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class ContractsController(IContractService contractService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] PurchaseContractFilterRequest filter, CancellationToken ct)
        => Ok(await contractService.GetPagedAsync(filter, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await contractService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseContractRequest request, CancellationToken ct)
    {
        var result = await contractService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePurchaseContractRequest request, CancellationToken ct)
        => Ok(await contractService.UpdateAsync(id, request, ct));

    [HttpPut("{id:guid}/activate")]
    public async Task<IActionResult> Activate(Guid id, CancellationToken ct)
    {
        await contractService.ActivateAsync(id, ct);
        return Ok();
    }

    [HttpPut("{id:guid}/terminate")]
    public async Task<IActionResult> Terminate(Guid id, CancellationToken ct)
    {
        await contractService.TerminateAsync(id, ct);
        return Ok();
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> Lookup([FromQuery] string? search, CancellationToken ct)
        => Ok(await contractService.LookupAsync(search, ct));

    [HttpGet("{id:guid}/lines/lookup")]
    public async Task<IActionResult> LookupLines(Guid id, [FromQuery] string? search, CancellationToken ct)
        => Ok(await contractService.LookupLinesAsync(id, search, ct));
}
