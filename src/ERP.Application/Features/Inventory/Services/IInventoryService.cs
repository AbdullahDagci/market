using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface IInventoryService
{
    // Movement
    Task<InventoryMovementDto> CreateMovementAsync(CreateMovementRequest request, CancellationToken ct = default);
    Task<PagedResult<InventoryMovementDto>> GetMovementsPagedAsync(MovementFilterRequest filter, CancellationToken ct = default);
    Task<InventoryMovementDto?> GetMovementByIdAsync(Guid id, CancellationToken ct = default);

    // Balance
    Task<PagedResult<InventoryBalanceDto>> GetBalancesPagedAsync(BalanceFilterRequest filter, CancellationToken ct = default);
    Task<List<BalanceByProductDto>> GetBalancesByProductAsync(Guid productId, CancellationToken ct = default);
    Task<decimal> GetAvailableQuantityAsync(Guid productId, Guid? productVariantId, Guid locationId, CancellationToken ct = default);
    Task<decimal> GetTransitQuantityAsync(Guid productId, Guid destLocationId, CancellationToken ct = default);

    // Valuation
    Task<List<ValuationDto>> GetValuationAsync(ValuationFilterRequest filter, CancellationToken ct = default);

    // Cost
    Task<PagedResult<CostHistoryDto>> GetCostHistoryPagedAsync(CostHistoryFilterRequest filter, CancellationToken ct = default);

    // Opening Stock
    Task<InventoryMovementDto> CreateOpeningStockAsync(OpeningStockRequest request, CancellationToken ct = default);

    // Reserve / Release (for other modules)
    Task<Guid> ReserveStockAsync(CreateReservationRequest request, CancellationToken ct = default);
    Task ReleaseReservationAsync(Guid reservationId, CancellationToken ct = default);
}
