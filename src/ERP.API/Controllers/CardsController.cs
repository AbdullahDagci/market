using Microsoft.AspNetCore.RateLimiting;
using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;
using ERP.Application.Features.Customers.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class CardsController(ICardService cardService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<CardListResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await cardService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CardResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await cardService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<CardResponse>> Create(CreateCardRequest request, CancellationToken ct)
    {
        var result = await cardService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPost("bulk")]
    public async Task<ActionResult<List<CardResponse>>> BulkCreate(BulkCreateCardRequest request, CancellationToken ct)
        => Ok(await cardService.BulkCreateAsync(request, ct));

    [HttpPost("{cardId:guid}/load")]
    public async Task<ActionResult<CardTransactionResponse>> Load(Guid cardId, LoadCardRequest request, CancellationToken ct)
        => Ok(await cardService.LoadAsync(cardId, request, ct));

    [HttpPost("{cardId:guid}/transfer")]
    public async Task<ActionResult<CardTransactionResponse>> Transfer(Guid cardId, TransferCardRequest request, CancellationToken ct)
        => Ok(await cardService.TransferAsync(cardId, request, ct));

    [HttpGet("{cardId:guid}/transactions")]
    public async Task<ActionResult<List<CardTransactionResponse>>> GetTransactions(Guid cardId, CancellationToken ct)
        => Ok(await cardService.GetTransactionsAsync(cardId, ct));
}
