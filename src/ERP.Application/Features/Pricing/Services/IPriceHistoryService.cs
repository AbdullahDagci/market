using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;

namespace ERP.Application.Features.Pricing.Services;

public interface IPriceHistoryService
{
    Task<PagedResult<PriceHistoryDto>> GetPagedAsync(PriceHistoryFilterRequest filter, CancellationToken ct = default);
}
