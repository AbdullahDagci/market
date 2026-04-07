using ERP.Application.Common;
using ERP.Application.Features.Stores.DTOs;
using ERP.Domain.Enums;

namespace ERP.Application.Features.Stores.Services;

public interface IOkcDeviceService
{
    Task<OkcDeviceResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<OkcDeviceListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<OkcDeviceResponse> CreateAsync(CreateOkcDeviceRequest request, CancellationToken ct = default);
    Task<OkcDeviceResponse> UpdateAsync(Guid id, UpdateOkcDeviceRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<OkcDeviceResponse> ChangeStatusAsync(Guid id, OkcDeviceStatus status, CancellationToken ct = default);

    Task<ZReportResponse> AddZReportAsync(Guid deviceId, CreateZReportRequest request, CancellationToken ct = default);
    Task<List<ZReportResponse>> GetZReportsAsync(Guid deviceId, CancellationToken ct = default);
}
