using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class ConsignmentService(DbContext db) : IConsignmentService
{
    public async Task<PagedResult<ConsignmentStockDto>> GetPagedAsync(ConsignmentFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<ConsignmentStock>().AsNoTracking().AsQueryable();

        if (filter.SupplierId.HasValue)
            query = query.Where(c => c.SupplierId == filter.SupplierId.Value);
        if (filter.ProductId.HasValue)
            query = query.Where(c => c.ProductId == filter.ProductId.Value);
        if (filter.Status.HasValue)
            query = query.Where(c => c.Status == filter.Status.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(c => c.ReceivedDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Set<Product>()
            .Where(p => productIds.Contains(p.Id))
            .Select(p => new { p.Id, p.Code, p.Name })
            .ToDictionaryAsync(p => p.Id, ct);

        var supplierIds = items.Select(i => i.SupplierId).Distinct().ToList();
        var suppliers = await db.Set<Supplier>()
            .Where(s => supplierIds.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToDictionaryAsync(s => s.Id, ct);

        return new PagedResult<ConsignmentStockDto>
        {
            Items = items.Select(c =>
            {
                products.TryGetValue(c.ProductId, out var product);
                suppliers.TryGetValue(c.SupplierId, out var supplier);
                return new ConsignmentStockDto(c.Id, c.SupplierId, supplier?.Name,
                    c.ProductId, product?.Code, product?.Name,
                    c.LocationType, c.LocationId, c.Quantity, c.AgreedPrice,
                    c.ReceivedDate, c.Status);
            }).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<ConsignmentStockDto> CreateAsync(CreateConsignmentRequest request, CancellationToken ct = default)
    {
        var consignment = new ConsignmentStock
        {
            SupplierId = request.SupplierId,
            ProductId = request.ProductId,
            LocationType = request.LocationType,
            LocationId = request.LocationId,
            Quantity = request.Quantity,
            AgreedPrice = request.AgreedPrice,
            ReceivedDate = DateTime.UtcNow,
            ExpiryDate = request.ExpiryDate,
            Status = ConsignmentStatus.InStock,
            Notes = request.Notes
        };

        consignment.Movements.Add(new ConsignmentStockMovement
        {
            ConsignmentStockId = consignment.Id,
            MovementType = ConsignmentMovementType.Received,
            Quantity = request.Quantity,
            MovementDate = DateTime.UtcNow
        });

        db.Set<ConsignmentStock>().Add(consignment);
        await db.SaveChangesAsync(ct);

        return new ConsignmentStockDto(consignment.Id, consignment.SupplierId, null,
            consignment.ProductId, null, null,
            consignment.LocationType, consignment.LocationId,
            consignment.Quantity, consignment.AgreedPrice,
            consignment.ReceivedDate, consignment.Status);
    }

    public async Task ReturnAsync(Guid id, ConsignmentReturnRequest request, CancellationToken ct = default)
    {
        var consignment = await db.Set<ConsignmentStock>()
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new KeyNotFoundException($"Consignment {id} not found");

        if (request.Quantity > consignment.Quantity)
            throw new InvalidOperationException($"Return quantity ({request.Quantity}) exceeds available ({consignment.Quantity})");

        consignment.Quantity -= request.Quantity;
        consignment.Status = consignment.Quantity <= 0 ? ConsignmentStatus.Returned : ConsignmentStatus.InStock;

        db.Set<ConsignmentStockMovement>().Add(new ConsignmentStockMovement
        {
            ConsignmentStockId = consignment.Id,
            MovementType = ConsignmentMovementType.Returned,
            Quantity = request.Quantity,
            MovementDate = DateTime.UtcNow,
            Notes = request.Notes
        });

        await db.SaveChangesAsync(ct);
    }

    public async Task<List<ConsignmentMovementDto>> GetMovementsAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<ConsignmentStockMovement>()
            .AsNoTracking()
            .Where(m => m.ConsignmentStockId == id)
            .OrderByDescending(m => m.MovementDate)
            .Select(m => new ConsignmentMovementDto(m.Id, m.MovementType, m.Quantity, m.MovementDate, m.Notes))
            .ToListAsync(ct);
    }
}
