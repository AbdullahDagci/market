using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;

namespace ERP.Application.Features.Pricing.Services;

public interface IStorePriceOverrideService
{
    Task<PagedResult<StorePriceOverrideDto>> GetPagedAsync(PagedRequest request, Guid? storeId = null, CancellationToken ct = default);
    Task<StorePriceOverrideDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<StorePriceOverrideDto> CreateAsync(CreateStorePriceOverrideRequest request, CancellationToken ct = default);
    Task<StorePriceOverrideDto> UpdateAsync(Guid id, UpdateStorePriceOverrideRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
