using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;

namespace ERP.Application.Features.Customers.Services;

public interface ICardService
{
    Task<CardResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<CardListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<CardResponse> CreateAsync(CreateCardRequest request, CancellationToken ct = default);
    Task<List<CardResponse>> BulkCreateAsync(BulkCreateCardRequest request, CancellationToken ct = default);
    Task<CardTransactionResponse> LoadAsync(Guid cardId, LoadCardRequest request, CancellationToken ct = default);
    Task<CardTransactionResponse> TransferAsync(Guid sourceCardId, TransferCardRequest request, CancellationToken ct = default);
    Task<List<CardTransactionResponse>> GetTransactionsAsync(Guid cardId, CancellationToken ct = default);
}
