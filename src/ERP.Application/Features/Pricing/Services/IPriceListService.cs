using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;

namespace ERP.Application.Features.Pricing.Services;

public interface IPriceListService
{
    Task<PagedResult<PriceListDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<PriceListDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PriceListDto> CreateAsync(CreatePriceListRequest request, CancellationToken ct = default);
    Task<PriceListDto> UpdateAsync(Guid id, UpdatePriceListRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<PriceListItemDto> AddItemAsync(Guid priceListId, CreatePriceListItemRequest request, CancellationToken ct = default);
    Task<PriceListItemDto> UpdateItemAsync(Guid priceListId, Guid itemId, UpdatePriceListItemRequest request, CancellationToken ct = default);
    Task RemoveItemAsync(Guid priceListId, Guid itemId, CancellationToken ct = default);
}
