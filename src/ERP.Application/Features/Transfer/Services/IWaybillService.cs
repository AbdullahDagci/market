using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface IWaybillService
{
    Task<PagedResult<WaybillDto>> GetPagedAsync(WaybillFilterRequest filter, CancellationToken ct = default);
    Task<WaybillDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<WaybillDto> UpdateAsync(Guid id, UpdateWaybillRequest request, CancellationToken ct = default);
    Task PrintAsync(Guid id, CancellationToken ct = default);
    Task MarkInTransitAsync(Guid id, CancellationToken ct = default);
    Task CancelAsync(Guid id, CancellationToken ct = default);
    Task<WaybillDto?> GetPrintDataAsync(Guid id, CancellationToken ct = default);
}
