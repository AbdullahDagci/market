using Asp.Versioning;
using ERP.Application.Features.Transfer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Transfer.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/transfer-receipts")]
[ApiController]
[Authorize]
public class ReceiptsController(ITransferReceiptService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, CancellationToken ct = default)
    {
        var result = await service.GetPagedAsync(pageNumber, pageSize, search, ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await service.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
