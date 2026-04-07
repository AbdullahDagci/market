using Asp.Versioning;
using ERP.Application.Features.Finance.DTOs;
using ERP.Application.Features.Finance.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.Finance.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/cash-transactions")]
[ApiController]
[Authorize]
public class CashTransactionsController(ICashTransactionService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] CashTransactionFilterRequest filter, CancellationToken ct)
        => Ok(await service.GetPagedAsync(filter, ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCashTransactionRequest request, CancellationToken ct)
        => Ok(await service.CreateAsync(request, ct));
}
