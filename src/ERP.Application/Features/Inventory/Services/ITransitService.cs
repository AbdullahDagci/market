using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface ITransitService
{
    Task<PagedResult<InventoryTransitDto>> GetPagedAsync(TransitFilterRequest filter, CancellationToken ct = default);
    Task<List<TransitSummaryDto>> GetSummaryAsync(CancellationToken ct = default);
}
