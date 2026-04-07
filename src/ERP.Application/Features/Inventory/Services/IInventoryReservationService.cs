using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface IInventoryReservationService
{
    Task<PagedResult<InventoryReservationDto>> GetPagedAsync(ReservationFilterRequest filter, CancellationToken ct = default);
    Task ReleaseAsync(Guid id, CancellationToken ct = default);
    Task ExpireOverdueAsync(CancellationToken ct = default);
}
