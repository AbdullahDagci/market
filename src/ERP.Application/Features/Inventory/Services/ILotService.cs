using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface ILotService
{
    Task<PagedResult<InventoryLotDto>> GetLotsPagedAsync(LotFilterRequest filter, CancellationToken ct = default);
    Task<List<InventoryLotDto>> GetExpiringLotsAsync(int days, CancellationToken ct = default);
    Task<InventoryLotDto> UpdateLotStatusAsync(Guid lotId, UpdateLotStatusRequest request, CancellationToken ct = default);
}
