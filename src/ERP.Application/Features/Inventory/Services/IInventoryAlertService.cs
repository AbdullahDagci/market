using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface IInventoryAlertService
{
    Task CheckAndCreateAlertsAsync(Guid productId, Guid locationId, CancellationToken ct = default);
    Task<PagedResult<StockAlertDto>> GetAlertsPagedAsync(AlertFilterRequest filter, CancellationToken ct = default);
    Task<List<AlertSummaryDto>> GetAlertSummaryAsync(CancellationToken ct = default);
    Task MarkAsReadAsync(Guid id, CancellationToken ct = default);
    Task MarkAsResolvedAsync(Guid id, CancellationToken ct = default);
}
