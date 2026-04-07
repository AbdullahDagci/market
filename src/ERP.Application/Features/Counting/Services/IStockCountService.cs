using ERP.Application.Common;
using ERP.Application.Features.Counting.DTOs;

namespace ERP.Application.Features.Counting.Services;

public interface IStockCountService
{
    Task<PagedResult<StockCountDto>> GetPagedAsync(StockCountFilterRequest filter, CancellationToken ct = default);
    Task<StockCountDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<StockCountDto> CreateAsync(CreateStockCountRequest request, CancellationToken ct = default);
    Task StartAsync(Guid id, CancellationToken ct = default);
    Task<StockCountItemDto> AddItemAsync(Guid countId, AddStockCountItemRequest request, CancellationToken ct = default);
    Task CompleteAsync(Guid id, CancellationToken ct = default);
    Task ApproveAsync(Guid id, CancellationToken ct = default);
}
