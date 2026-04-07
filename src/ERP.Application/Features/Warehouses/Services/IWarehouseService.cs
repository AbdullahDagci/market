using ERP.Application.Common;
using ERP.Application.Features.Warehouses.DTOs;

namespace ERP.Application.Features.Warehouses.Services;

public interface IWarehouseService
{
    Task<WarehouseResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<WarehouseListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<WarehouseResponse> CreateAsync(CreateWarehouseRequest request, CancellationToken ct = default);
    Task<WarehouseResponse> UpdateAsync(Guid id, UpdateWarehouseRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);

    Task<WarehouseZoneResponse> AddZoneAsync(Guid warehouseId, CreateWarehouseZoneRequest request, CancellationToken ct = default);
    Task<WarehouseZoneResponse> UpdateZoneAsync(Guid warehouseId, Guid zoneId, UpdateWarehouseZoneRequest request, CancellationToken ct = default);
    Task DeleteZoneAsync(Guid warehouseId, Guid zoneId, CancellationToken ct = default);

    Task<WarehouseLocationResponse> AddLocationAsync(Guid warehouseId, Guid zoneId, CreateWarehouseLocationRequest request, CancellationToken ct = default);
    Task<WarehouseLocationResponse> UpdateLocationAsync(Guid warehouseId, Guid zoneId, Guid locationId, UpdateWarehouseLocationRequest request, CancellationToken ct = default);
    Task DeleteLocationAsync(Guid warehouseId, Guid zoneId, Guid locationId, CancellationToken ct = default);
}
