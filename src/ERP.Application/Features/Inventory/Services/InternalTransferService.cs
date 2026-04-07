using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Inventory.Services;

public class InternalTransferService(DbContext db, IInventoryService inventoryService) : IInternalTransferService
{
    public async Task<PagedResult<InternalTransferDto>> GetPagedAsync(InternalTransferFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InternalTransfer>().AsNoTracking().AsQueryable();

        if (filter.WarehouseId.HasValue)
            query = query.Where(t => t.WarehouseId == filter.WarehouseId.Value);
        if (filter.Status.HasValue)
            query = query.Where(t => t.Status == filter.Status.Value);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .Include(t => t.Lines)
            .OrderByDescending(t => t.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        return new PagedResult<InternalTransferDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<InternalTransferDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var transfer = await db.Set<InternalTransfer>()
            .AsNoTracking()
            .Include(t => t.Lines)
            .FirstOrDefaultAsync(t => t.Id == id, ct);

        return transfer == null ? null : MapToDto(transfer);
    }

    public async Task<InternalTransferDto> CreateAsync(CreateInternalTransferRequest request, CancellationToken ct = default)
    {
        if (request.FromLocationId == request.ToLocationId)
            throw new InvalidOperationException("Source and destination locations must be different");

        // Generate transfer number
        var year = DateTime.UtcNow.Year;
        var lastNumber = await db.Set<InternalTransfer>()
            .Where(t => t.TransferNumber.StartsWith($"IT-{year}"))
            .OrderByDescending(t => t.TransferNumber)
            .Select(t => t.TransferNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber.AsSpan(8), out var lastSeq))
            seq = lastSeq + 1;

        var transfer = new InternalTransfer
        {
            TransferNumber = $"IT-{year}{seq:D4}",
            WarehouseId = request.WarehouseId,
            FromLocationId = request.FromLocationId,
            ToLocationId = request.ToLocationId,
            Status = InternalTransferStatus.Draft,
            Notes = request.Notes
        };

        foreach (var lineReq in request.Lines)
        {
            transfer.Lines.Add(new InternalTransferLine
            {
                InternalTransferId = transfer.Id,
                ProductId = lineReq.ProductId,
                ProductVariantId = lineReq.ProductVariantId,
                LotId = lineReq.LotId,
                Quantity = lineReq.Quantity
            });
        }

        db.Set<InternalTransfer>().Add(transfer);
        await db.SaveChangesAsync(ct);

        return MapToDto(transfer);
    }

    public async Task<InternalTransferDto> CompleteAsync(Guid id, CancellationToken ct = default)
    {
        var transfer = await db.Set<InternalTransfer>()
            .Include(t => t.Lines)
            .FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new KeyNotFoundException($"Internal transfer {id} not found");

        if (transfer.Status != InternalTransferStatus.Draft)
            throw new InvalidOperationException($"Transfer {transfer.TransferNumber} is not in Draft status");

        // Create inventory movement for internal transfer (atomically out + in)
        var movementRequest = new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.InternalTransfer,
            DocumentId = transfer.Id,
            DocumentNumber = transfer.TransferNumber,
            MovementDate = DateTime.UtcNow,
            LocationType = LocationType.Warehouse,
            LocationId = transfer.WarehouseId,
            Lines = []
        };

        // For each line: create outbound from source, inbound to destination
        foreach (var line in transfer.Lines)
        {
            // Get current cost for the product at source location
            var sourceBalance = await db.Set<InventoryBalance>()
                .FirstOrDefaultAsync(b =>
                    b.ProductId == line.ProductId &&
                    b.ProductVariantId == line.ProductVariantId &&
                    b.WarehouseLocationId == transfer.FromLocationId, ct);

            var unitCost = sourceBalance?.AverageCost ?? 0;

            // Outbound from source
            movementRequest.Lines.Add(new CreateMovementLineRequest
            {
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                LotId = line.LotId,
                Quantity = -line.Quantity,
                UnitCost = unitCost
            });

            // Inbound to destination (same cost - no cost change in internal transfer)
            movementRequest.Lines.Add(new CreateMovementLineRequest
            {
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                LotId = line.LotId,
                Quantity = line.Quantity,
                UnitCost = unitCost
            });
        }

        await inventoryService.CreateMovementAsync(movementRequest, ct);

        transfer.Status = InternalTransferStatus.Completed;
        transfer.TransferDate = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return MapToDto(transfer);
    }

    private static InternalTransferDto MapToDto(InternalTransfer t) =>
        new(t.Id, t.TransferNumber, t.WarehouseId,
            t.FromLocationId, null, t.ToLocationId, null,
            t.Status, t.TransferDate, t.Notes,
            t.Lines.Select(l => new InternalTransferLineDto(
                l.Id, l.ProductId, null, null, l.ProductVariantId, l.LotId, l.Quantity)).ToList());
}
