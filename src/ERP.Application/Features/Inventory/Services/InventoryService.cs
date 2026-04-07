using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Inventory.Services;

public class InventoryService(
    DbContext db,
    IDistributedLockService lockService,
    ILogger<InventoryService> logger) : IInventoryService
{
    private const int MaxRetries = 3;
    private static readonly TimeSpan LockExpiry = TimeSpan.FromSeconds(10);

    // ── Movement Creation (CRITICAL) ──

    public async Task<InventoryMovementDto> CreateMovementAsync(CreateMovementRequest request, CancellationToken ct = default)
    {
        var movement = new InventoryMovement
        {
            DocumentType = request.DocumentType,
            DocumentId = request.DocumentId,
            DocumentNumber = request.DocumentNumber,
            MovementDate = request.MovementDate ?? DateTime.UtcNow,
            LocationType = request.LocationType,
            LocationId = request.LocationId,
            Notes = request.Notes
        };

        foreach (var lineReq in request.Lines)
        {
            var line = new InventoryMovementLine
            {
                MovementId = movement.Id,
                ProductId = lineReq.ProductId,
                ProductVariantId = lineReq.ProductVariantId,
                LotId = lineReq.LotId,
                Quantity = lineReq.Quantity,
                UnitId = lineReq.UnitId,
                UnitCost = lineReq.UnitCost,
                TotalCost = lineReq.Quantity * lineReq.UnitCost
            };

            // Auto-create lot if lot tracking and lot number provided
            if (lineReq.LotId == null && lineReq.LotNumber != null)
            {
                var lot = await GetOrCreateLotAsync(lineReq.ProductId, lineReq.LotNumber, lineReq.LotExpiryDate, ct);
                line.LotId = lot.Id;
            }

            movement.Lines.Add(line);
        }

        db.Set<InventoryMovement>().Add(movement);

        // Update balances with distributed lock per product+location
        foreach (var line in movement.Lines)
        {
            await UpdateBalanceWithLockAsync(
                line.ProductId, line.ProductVariantId, request.LocationType, request.LocationId,
                null, line.LotId, line.Quantity, line.UnitCost, line.Id, ct);
        }

        await db.SaveChangesAsync(ct);

        logger.LogInformation("Movement {DocumentType} created: {DocumentNumber} with {LineCount} lines",
            movement.DocumentType, movement.DocumentNumber, movement.Lines.Count);

        return MapMovementToDto(movement);
    }

    public async Task<InventoryMovementDto> CreateOpeningStockAsync(OpeningStockRequest request, CancellationToken ct = default)
    {
        var movementRequest = new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.OpeningStock,
            DocumentId = Guid.NewGuid(),
            DocumentNumber = $"OS-{DateTime.UtcNow:yyyyMMddHHmmss}",
            MovementDate = DateTime.UtcNow,
            LocationType = request.LocationType,
            LocationId = request.LocationId,
            Lines = request.Lines.Select(l => new CreateMovementLineRequest
            {
                ProductId = l.ProductId,
                ProductVariantId = l.ProductVariantId,
                Quantity = Math.Abs(l.Quantity), // Opening stock always positive
                UnitCost = l.UnitCost,
                LotNumber = l.LotNumber,
                LotExpiryDate = l.LotExpiryDate
            }).ToList()
        };

        return await CreateMovementAsync(movementRequest, ct);
    }

    // ── Balance Queries ──

    public async Task<PagedResult<InventoryBalanceDto>> GetBalancesPagedAsync(BalanceFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryBalance>().AsNoTracking().AsQueryable();

        if (filter.LocationType.HasValue)
            query = query.Where(b => b.LocationType == filter.LocationType.Value);
        if (filter.LocationId.HasValue)
            query = query.Where(b => b.LocationId == filter.LocationId.Value);
        if (filter.ProductId.HasValue)
            query = query.Where(b => b.ProductId == filter.ProductId.Value);
        if (filter.ProductVariantId.HasValue)
            query = query.Where(b => b.ProductVariantId == filter.ProductVariantId.Value);
        if (filter.HasStock == true)
            query = query.Where(b => b.Quantity > 0);
        if (filter.HasStock == false)
            query = query.Where(b => b.Quantity <= 0);

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var searchProducts = db.Set<Product>().Where(p => p.Name.Contains(filter.Search) || p.Code.Contains(filter.Search));
            query = query.Where(b => searchProducts.Any(p => p.Id == b.ProductId));
        }

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderBy(b => b.ProductId)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return new PagedResult<InventoryBalanceDto>
        {
            Items = items.Select(b =>
            {
                products.TryGetValue(b.ProductId, out var product);
                return new InventoryBalanceDto(
                    b.Id, b.ProductId, product?.Code, product?.Name,
                    b.ProductVariantId, b.LocationType, b.LocationId, null,
                    b.Quantity, b.ReservedQuantity, b.Quantity - b.ReservedQuantity,
                    b.AverageCost, b.LastCost, b.Quantity * b.AverageCost);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<List<BalanceByProductDto>> GetBalancesByProductAsync(Guid productId, CancellationToken ct = default)
    {
        var balances = await db.Set<InventoryBalance>()
            .AsNoTracking()
            .Where(b => b.ProductId == productId)
            .ToListAsync(ct);

        var locationIds = balances.Select(b => b.LocationId).Distinct().ToList();

        var transitQuantities = await db.Set<InventoryTransit>()
            .Where(t => t.ProductId == productId && t.Status == TransitStatus.InTransit)
            .GroupBy(t => t.DestLocationId)
            .Select(g => new { LocationId = g.Key, Quantity = g.Sum(t => t.Quantity) })
            .ToDictionaryAsync(x => x.LocationId, x => x.Quantity, ct);

        return balances.Select(b =>
        {
            transitQuantities.TryGetValue(b.LocationId, out var transitQty);
            return new BalanceByProductDto(
                b.LocationType, b.LocationId, null,
                b.Quantity, b.ReservedQuantity, b.Quantity - b.ReservedQuantity,
                transitQty);
        }).ToList();
    }

    public async Task<decimal> GetAvailableQuantityAsync(Guid productId, Guid? productVariantId, Guid locationId, CancellationToken ct = default)
    {
        var balance = await db.Set<InventoryBalance>()
            .AsNoTracking()
            .Where(b => b.ProductId == productId && b.ProductVariantId == productVariantId && b.LocationId == locationId)
            .FirstOrDefaultAsync(ct);

        return balance == null ? 0 : balance.Quantity - balance.ReservedQuantity;
    }

    public async Task<decimal> GetTransitQuantityAsync(Guid productId, Guid destLocationId, CancellationToken ct = default)
    {
        return await db.Set<InventoryTransit>()
            .Where(t => t.ProductId == productId && t.DestLocationId == destLocationId && t.Status == TransitStatus.InTransit)
            .SumAsync(t => t.Quantity, ct);
    }

    // ── Valuation ──

    public async Task<List<ValuationDto>> GetValuationAsync(ValuationFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryBalance>().AsNoTracking().Where(b => b.Quantity > 0);

        if (filter.LocationType.HasValue)
            query = query.Where(b => b.LocationType == filter.LocationType.Value);
        if (filter.LocationId.HasValue)
            query = query.Where(b => b.LocationId == filter.LocationId.Value);

        var balances = await query.ToListAsync(ct);

        var productIds = balances.Select(b => b.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name, p.CategoryId })
            .ToListAsync(ct);

        if (filter.CategoryId.HasValue)
            products = products.Where(p => p.CategoryId == filter.CategoryId.Value).ToList();

        var productMap = products.ToDictionary(p => p.Id);

        var policies = await db.Set<ProductStockPolicy>()
            .Where(p => productIds.Contains(p.ProductId))
            .ToDictionaryAsync(p => p.ProductId, ct);

        return balances
            .Where(b => productMap.ContainsKey(b.ProductId))
            .Select(b =>
            {
                productMap.TryGetValue(b.ProductId, out var product);
                policies.TryGetValue(b.ProductId, out var policy);
                var method = policy?.CostingMethod ?? CostingMethod.WeightedAverage;
                var unitCost = method == CostingMethod.LastCost ? b.LastCost : b.AverageCost;
                return new ValuationDto(
                    b.ProductId, product?.Code, product?.Name,
                    b.LocationType, b.LocationId, null,
                    b.Quantity, unitCost, b.Quantity * unitCost, method);
            }).ToList();
    }

    // ── Cost History ──

    public async Task<PagedResult<CostHistoryDto>> GetCostHistoryPagedAsync(CostHistoryFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryCostHistory>().AsNoTracking().AsQueryable();

        if (filter.ProductId.HasValue)
            query = query.Where(h => h.ProductId == filter.ProductId.Value);
        if (filter.DateFrom.HasValue)
            query = query.Where(h => h.TransactionDate >= filter.DateFrom.Value);
        if (filter.DateTo.HasValue)
            query = query.Where(h => h.TransactionDate <= filter.DateTo.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(h => h.TransactionDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        return new PagedResult<CostHistoryDto>
        {
            Items = items.Select(h =>
            {
                products.TryGetValue(h.ProductId, out var product);
                return new CostHistoryDto(h.Id, h.ProductId, product?.Code, product?.Name,
                    h.CostingMethod, h.QuantityBefore, h.QuantityAfter,
                    h.CostBefore, h.CostAfter, h.UnitCost, h.TransactionDate);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    // ── Movement Queries ──

    public async Task<PagedResult<InventoryMovementDto>> GetMovementsPagedAsync(MovementFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryMovement>().AsNoTracking().AsQueryable();

        if (filter.ProductId.HasValue)
        {
            var movementIds = db.Set<InventoryMovementLine>()
                .Where(l => l.ProductId == filter.ProductId.Value)
                .Select(l => l.MovementId);
            query = query.Where(m => movementIds.Contains(m.Id));
        }
        if (filter.LocationId.HasValue)
            query = query.Where(m => m.LocationId == filter.LocationId.Value);
        if (filter.DocumentType.HasValue)
            query = query.Where(m => m.DocumentType == filter.DocumentType.Value);
        if (filter.DateFrom.HasValue)
            query = query.Where(m => m.MovementDate >= filter.DateFrom.Value);
        if (filter.DateTo.HasValue)
            query = query.Where(m => m.MovementDate <= filter.DateTo.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .Include(m => m.Lines).ThenInclude(l => l.Product)
            .OrderByDescending(m => m.MovementDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        return new PagedResult<InventoryMovementDto>
        {
            Items = items.Select(m => MapMovementToDto(m, includeLines: true)).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<InventoryMovementDto?> GetMovementByIdAsync(Guid id, CancellationToken ct = default)
    {
        var movement = await db.Set<InventoryMovement>()
            .AsNoTracking()
            .Include(m => m.Lines)
            .FirstOrDefaultAsync(m => m.Id == id, ct);

        if (movement == null) return null;

        var productIds = movement.Lines.Select(l => l.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        var lotIds = movement.Lines.Where(l => l.LotId.HasValue).Select(l => l.LotId!.Value).Distinct().ToList();
        var lots = lotIds.Count > 0
            ? await db.Set<InventoryLot>()
                .Where(l => lotIds.Contains(l.Id))
                .ToDictionaryAsync(l => l.Id, ct)
            : new Dictionary<Guid, InventoryLot>();

        return new InventoryMovementDto(
            movement.Id, movement.DocumentType, movement.DocumentId, movement.DocumentNumber,
            movement.MovementDate, movement.LocationType, movement.LocationId,
            movement.Notes, movement.CreatedAt, movement.CreatedBy,
            movement.Lines.Select(l =>
            {
                products.TryGetValue(l.ProductId, out var product);
                lots.TryGetValue(l.LotId ?? Guid.Empty, out var lot);
                return new InventoryMovementLineDto(
                    l.Id, l.ProductId, product?.Code, product?.Name,
                    l.ProductVariantId, l.LotId, lot?.LotNumber,
                    l.Quantity, l.UnitCost, l.TotalCost);
            }).ToList());
    }

    // ── Reservation (for other modules) ──

    public async Task<Guid> ReserveStockAsync(CreateReservationRequest request, CancellationToken ct = default)
    {
        var available = await GetAvailableQuantityAsync(request.ProductId, request.ProductVariantId, request.LocationId, ct);
        if (available < request.Quantity)
            throw new InvalidOperationException($"Insufficient available stock. Available: {available}, Requested: {request.Quantity}");

        var reservation = new InventoryReservation
        {
            ProductId = request.ProductId,
            ProductVariantId = request.ProductVariantId,
            LocationType = request.LocationType,
            LocationId = request.LocationId,
            LotId = request.LotId,
            Quantity = request.Quantity,
            ReservationType = request.ReservationType,
            ReferenceDocumentId = request.ReferenceDocumentId,
            ExpiresAt = request.ExpiresAt,
            Status = ReservationStatus.Active
        };

        db.Set<InventoryReservation>().Add(reservation);

        // Update balance reserved quantity
        var balance = await db.Set<InventoryBalance>()
            .FirstOrDefaultAsync(b =>
                b.ProductId == request.ProductId &&
                b.ProductVariantId == request.ProductVariantId &&
                b.LocationId == request.LocationId, ct);

        if (balance != null)
            balance.ReservedQuantity += request.Quantity;

        await db.SaveChangesAsync(ct);
        return reservation.Id;
    }

    public async Task ReleaseReservationAsync(Guid reservationId, CancellationToken ct = default)
    {
        var reservation = await db.Set<InventoryReservation>()
            .FirstOrDefaultAsync(r => r.Id == reservationId && r.Status == ReservationStatus.Active, ct)
            ?? throw new KeyNotFoundException($"Active reservation {reservationId} not found");

        reservation.Status = ReservationStatus.Released;

        var balance = await db.Set<InventoryBalance>()
            .FirstOrDefaultAsync(b =>
                b.ProductId == reservation.ProductId &&
                b.ProductVariantId == reservation.ProductVariantId &&
                b.LocationId == reservation.LocationId, ct);

        if (balance != null)
        {
            balance.ReservedQuantity = Math.Max(0, balance.ReservedQuantity - reservation.Quantity);
        }

        await db.SaveChangesAsync(ct);
    }

    // ── Private: Balance Update with Lock ──

    private async Task UpdateBalanceWithLockAsync(
        Guid productId, Guid? productVariantId,
        LocationType locationType, Guid locationId,
        Guid? warehouseLocationId, Guid? lotId,
        decimal quantity, decimal unitCost,
        Guid movementLineId, CancellationToken ct)
    {
        var lockKey = $"inv:{productId}:{locationId}";

        for (int attempt = 0; attempt < MaxRetries; attempt++)
        {
            await using var lockHandle = await lockService.AcquireAsync(lockKey, LockExpiry, ct);
            if (lockHandle == null)
            {
                if (attempt == MaxRetries - 1)
                    throw new InvalidOperationException($"Could not acquire lock for inventory update after {MaxRetries} attempts");
                await Task.Delay(100 * (attempt + 1), ct);
                continue;
            }

            try
            {
                var balance = await db.Set<InventoryBalance>()
                    .FirstOrDefaultAsync(b =>
                        b.ProductId == productId &&
                        b.ProductVariantId == productVariantId &&
                        b.LocationType == locationType &&
                        b.LocationId == locationId &&
                        b.WarehouseLocationId == warehouseLocationId &&
                        b.LotId == lotId, ct);

                if (balance == null)
                {
                    balance = new InventoryBalance
                    {
                        ProductId = productId,
                        ProductVariantId = productVariantId,
                        LocationType = locationType,
                        LocationId = locationId,
                        WarehouseLocationId = warehouseLocationId,
                        LotId = lotId,
                        Quantity = 0,
                        ReservedQuantity = 0,
                        AverageCost = 0,
                        LastCost = 0
                    };
                    db.Set<InventoryBalance>().Add(balance);
                }

                // Check negative stock
                var newQuantity = balance.Quantity + quantity;
                if (newQuantity < 0)
                {
                    var policy = await db.Set<ProductStockPolicy>()
                        .FirstOrDefaultAsync(p => p.ProductId == productId, ct);

                    if (policy == null || !policy.NegativeStockAllowed)
                        throw new InvalidOperationException(
                            $"Insufficient stock. Current: {balance.Quantity}, Requested: {Math.Abs(quantity)}. Negative stock not allowed.");
                }

                // Cost calculation
                var costingMethod = await GetCostingMethodAsync(productId, ct);
                var costBefore = balance.AverageCost;
                var quantityBefore = balance.Quantity;

                if (quantity > 0) // Inbound
                {
                    switch (costingMethod)
                    {
                        case CostingMethod.WeightedAverage:
                            if (balance.Quantity + quantity != 0)
                            {
                                balance.AverageCost = ((balance.Quantity * balance.AverageCost) + (quantity * unitCost))
                                    / (balance.Quantity + quantity);
                            }
                            break;
                        case CostingMethod.FIFO:
                            // Create FIFO layer for inbound
                            db.Set<InventoryFIFOLayer>().Add(new InventoryFIFOLayer
                            {
                                ProductId = productId,
                                ProductVariantId = productVariantId,
                                LocationType = locationType,
                                LocationId = locationId,
                                LotId = lotId,
                                ReceivedDate = DateTime.UtcNow,
                                MovementLineId = movementLineId,
                                OriginalQuantity = quantity,
                                RemainingQuantity = quantity,
                                UnitCost = unitCost
                            });
                            // Recalculate average from FIFO layers for balance display
                            break;
                        case CostingMethod.LastCost:
                            balance.AverageCost = unitCost;
                            break;
                    }
                    balance.LastCost = unitCost;
                }
                else if (quantity < 0 && costingMethod == CostingMethod.FIFO) // Outbound FIFO
                {
                    await ConsumeFIFOLayersAsync(productId, productVariantId, locationType, locationId, Math.Abs(quantity), ct);
                }

                balance.Quantity = newQuantity;

                // Record cost history
                db.Set<InventoryCostHistory>().Add(new InventoryCostHistory
                {
                    ProductId = productId,
                    ProductVariantId = productVariantId,
                    LocationType = locationType,
                    LocationId = locationId,
                    TransactionDate = DateTime.UtcNow,
                    MovementLineId = movementLineId,
                    CostingMethod = costingMethod,
                    QuantityBefore = quantityBefore,
                    QuantityAfter = newQuantity,
                    CostBefore = costBefore,
                    CostAfter = balance.AverageCost,
                    UnitCost = unitCost
                });

                return; // Success
            }
            catch (DbUpdateConcurrencyException) when (attempt < MaxRetries - 1)
            {
                logger.LogWarning("Concurrency conflict on balance update for Product {ProductId}, retrying ({Attempt}/{MaxRetries})",
                    productId, attempt + 1, MaxRetries);
                // Detach conflicting entities and retry
                foreach (var entry in db.ChangeTracker.Entries())
                {
                    if (entry.State == EntityState.Modified)
                        await entry.ReloadAsync(ct);
                }
            }
        }
    }

    private async Task ConsumeFIFOLayersAsync(
        Guid productId, Guid? productVariantId,
        LocationType locationType, Guid locationId,
        decimal quantityToConsume, CancellationToken ct)
    {
        var layers = await db.Set<InventoryFIFOLayer>()
            .Where(l => l.ProductId == productId &&
                        l.ProductVariantId == productVariantId &&
                        l.LocationType == locationType &&
                        l.LocationId == locationId &&
                        l.RemainingQuantity > 0)
            .OrderBy(l => l.ReceivedDate)
            .ToListAsync(ct);

        var remaining = quantityToConsume;
        foreach (var layer in layers)
        {
            if (remaining <= 0) break;

            var deduct = Math.Min(layer.RemainingQuantity, remaining);
            layer.RemainingQuantity -= deduct;
            remaining -= deduct;
        }
    }

    private async Task<CostingMethod> GetCostingMethodAsync(Guid productId, CancellationToken ct)
    {
        var policy = await db.Set<ProductStockPolicy>()
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.ProductId == productId, ct);
        return policy?.CostingMethod ?? CostingMethod.WeightedAverage;
    }

    private async Task<InventoryLot> GetOrCreateLotAsync(Guid productId, string lotNumber, DateTime? expiryDate, CancellationToken ct)
    {
        var lot = await db.Set<InventoryLot>()
            .FirstOrDefaultAsync(l => l.ProductId == productId && l.LotNumber == lotNumber, ct);

        if (lot != null) return lot;

        // Validate expiry date if required
        var policy = await db.Set<ProductStockPolicy>()
            .FirstOrDefaultAsync(p => p.ProductId == productId, ct);

        if (policy is { ExpiryTrackingRequired: true } && expiryDate == null)
            throw new InvalidOperationException($"Expiry date is required for product {productId} with expiry tracking enabled");

        lot = new InventoryLot
        {
            ProductId = productId,
            LotNumber = lotNumber,
            ExpiryDate = expiryDate,
            Status = LotStatus.Active
        };

        db.Set<InventoryLot>().Add(lot);
        return lot;
    }

    private static InventoryMovementDto MapMovementToDto(InventoryMovement m, bool includeLines = true) =>
        new(m.Id, m.DocumentType, m.DocumentId, m.DocumentNumber,
            m.MovementDate, m.LocationType, m.LocationId,
            m.Notes, m.CreatedAt, m.CreatedBy,
            includeLines ? m.Lines.Select(l => new InventoryMovementLineDto(
                l.Id, l.ProductId, l.Product?.Code, l.Product?.Name, l.ProductVariantId,
                l.LotId, null, l.Quantity, l.UnitCost, l.TotalCost)).ToList() : null);
}
