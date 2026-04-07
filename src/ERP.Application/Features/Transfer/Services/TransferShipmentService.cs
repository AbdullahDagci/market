using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Transfer.Enums;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Transfer.Services;

public class TransferShipmentService(
    DbContext db,
    ICurrentUserService currentUser,
    IInventoryService inventoryService,
    ILogger<TransferShipmentService> logger) : ITransferShipmentService
{
    public async Task<PagedResult<TransferShipmentDto>> GetPagedAsync(int pageNumber, int pageSize, string? search = null, CancellationToken ct = default)
    {
        var query = db.Set<TransferShipment>().AsNoTracking()
            .Include(x => x.TransferOrder)
            .Include(x => x.Lines)
            .AsQueryable();

        var totalCount = await query.CountAsync(ct);
        var entities = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var items = entities.Select(x => new TransferShipmentDto(
            x.Id, x.ShipmentNumber, x.TransferOrderId, x.TransferOrder?.OrderNumber,
            x.ShippedBy ?? "", x.ShipmentDate, x.Notes, x.VehiclePlate, x.DriverName,
            x.CreatedAt, null, null)).ToList();

        return new PagedResult<TransferShipmentDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize,
        };
    }

    public async Task<TransferShipmentDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferShipment>()
            .AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.Waybill).ThenInclude(w => w!.Lines)
            .Include(x => x.TransferOrder)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var lines = entity.Lines.Select(l => new TransferShipmentLineDto(
            l.Id, l.TransferOrderLineId, l.ProductId,
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Code).FirstOrDefault(),
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Name).FirstOrDefault(),
            l.ProductVariantId, l.ShippedQuantity, l.UnitId,
            db.Set<Domain.Catalog.Entities.ProductUnit>().Where(u => u.Id == l.UnitId).Select(u => u.Name).FirstOrDefault(),
            l.LotId)).ToList();

        WaybillDto? waybillDto = null;
        if (entity.Waybill != null)
        {
            var wb = entity.Waybill;
            waybillDto = new WaybillDto(
                wb.Id, wb.WaybillNumber, wb.TransferShipmentId, entity.ShipmentNumber,
                wb.WaybillDate, wb.WaybillType, wb.SourceName, wb.SourceAddress,
                wb.DestName, wb.DestAddress, wb.VehiclePlate, wb.DriverName, wb.DriverTC,
                wb.CarrierName, wb.Status, wb.TotalPackages, wb.TotalWeight, wb.Notes,
                wb.PrintedBy, wb.PrintedAt, wb.DeliveredAt, wb.ReceivedByName, wb.CreatedAt,
                wb.Lines.Select(wl => new WaybillLineDto(
                    wl.Id, wl.ProductId, wl.ProductName, wl.UnitName,
                    wl.Quantity, wl.PackageCount, wl.Notes)).ToList());
        }

        return new TransferShipmentDto(
            entity.Id, entity.ShipmentNumber, entity.TransferOrderId, entity.TransferOrder.OrderNumber,
            entity.ShippedBy, entity.ShipmentDate, entity.Notes, entity.VehiclePlate,
            entity.DriverName, entity.CreatedAt, lines, waybillDto);
    }

    public async Task<TransferShipmentDto> CreateAsync(Guid transferOrderId, CreateShipmentRequest request, CancellationToken ct = default)
    {
        var order = await db.Set<TransferOrder>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == transferOrderId, ct)
            ?? throw new InvalidOperationException("Transfer order not found");

        if (order.Status is not (TransferOrderStatus.Approved or TransferOrderStatus.Shipped or TransferOrderStatus.PartiallyReceived))
            throw new InvalidOperationException("Transfer order must be Approved to ship");

        var shipmentNumber = await GenerateShipmentNumberAsync(ct);

        var shipment = new TransferShipment
        {
            ShipmentNumber = shipmentNumber,
            TransferOrderId = transferOrderId,
            ShippedBy = currentUser.UserName ?? "system",
            ShipmentDate = DateTime.UtcNow,
            VehiclePlate = request.VehiclePlate,
            DriverName = request.DriverName,
            Notes = request.Notes
        };

        foreach (var lineReq in request.Lines)
        {
            var orderLine = order.Lines.FirstOrDefault(l => l.Id == lineReq.TransferOrderLineId)
                ?? throw new InvalidOperationException($"Order line {lineReq.TransferOrderLineId} not found");

            var remainingToShip = orderLine.RequestedQuantity - orderLine.ShippedQuantity;
            if (lineReq.ShippedQuantity > remainingToShip)
                throw new InvalidOperationException($"Shipped quantity exceeds remaining for line {orderLine.Id}");

            shipment.Lines.Add(new TransferShipmentLine
            {
                TransferShipmentId = shipment.Id,
                TransferOrderLineId = lineReq.TransferOrderLineId,
                ProductId = orderLine.ProductId,
                ProductVariantId = orderLine.ProductVariantId,
                ShippedQuantity = lineReq.ShippedQuantity,
                UnitId = orderLine.UnitId,
                LotId = lineReq.LotId
            });

            orderLine.ShippedQuantity += lineReq.ShippedQuantity;
        }

        db.Set<TransferShipment>().Add(shipment);

        // Create inventory movement — outbound from source
        await inventoryService.CreateMovementAsync(new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.TransferShipment,
            DocumentId = shipment.Id,
            DocumentNumber = shipmentNumber,
            MovementDate = DateTime.UtcNow,
            LocationType = order.SourceLocationType,
            LocationId = order.SourceLocationId,
            Notes = $"Transfer shipment to order {order.OrderNumber}",
            Lines = shipment.Lines.Select(l => new CreateMovementLineRequest
            {
                ProductId = l.ProductId,
                ProductVariantId = l.ProductVariantId,
                LotId = l.LotId,
                Quantity = -l.ShippedQuantity, // negative = outbound
                UnitId = l.UnitId,
                UnitCost = 0 // cost handled by inventory service
            }).ToList()
        }, ct);

        // Add transit stock
        foreach (var sl in shipment.Lines)
        {
            db.Set<InventoryTransit>().Add(new InventoryTransit
            {
                ProductId = sl.ProductId,
                ProductVariantId = sl.ProductVariantId,
                LotId = sl.LotId,
                Quantity = sl.ShippedQuantity,
                UnitId = sl.UnitId,
                SourceLocationType = order.SourceLocationType,
                SourceLocationId = order.SourceLocationId,
                DestLocationType = order.DestLocationType,
                DestLocationId = order.DestLocationId,
                ShipmentDocumentId = shipment.Id,
                ShipmentDate = DateTime.UtcNow,
                Status = TransitStatus.InTransit
            });
        }

        // Release reservations for shipped items
        var reservations = await db.Set<Domain.Inventory.Entities.InventoryReservation>()
            .Where(r => r.ReferenceDocumentId == order.Id && r.Status == ReservationStatus.Active)
            .ToListAsync(ct);

        foreach (var sl in shipment.Lines)
        {
            var res = reservations.FirstOrDefault(r => r.ProductId == sl.ProductId && r.ProductVariantId == sl.ProductVariantId);
            if (res != null)
            {
                res.Quantity -= sl.ShippedQuantity;
                if (res.Quantity <= 0)
                    res.Status = ReservationStatus.Released;
            }
        }

        // Update order status
        if (order.Status == TransferOrderStatus.Approved)
            order.Status = TransferOrderStatus.Shipped;

        // Auto-create waybill
        await CreateWaybillForShipmentAsync(shipment, order, ct);

        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferShipment {Number} created for order {OrderNumber}", shipmentNumber, order.OrderNumber);
        return (await GetByIdAsync(shipment.Id, ct))!;
    }

    private async Task CreateWaybillForShipmentAsync(TransferShipment shipment, TransferOrder order, CancellationToken ct)
    {
        var waybillNumber = await GenerateWaybillNumberAsync(ct);

        var sourceName = order.SourceLocationType == LocationType.Warehouse
            ? await db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == order.SourceLocationId).Select(w => w.Name).FirstOrDefaultAsync(ct) ?? ""
            : await db.Set<Domain.Entities.Store>().Where(s => s.Id == order.SourceLocationId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "";

        var sourceAddress = order.SourceLocationType == LocationType.Warehouse
            ? await db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == order.SourceLocationId).Select(w => w.Address).FirstOrDefaultAsync(ct) ?? ""
            : await db.Set<Domain.Entities.Store>().Where(s => s.Id == order.SourceLocationId).Select(s => s.Address).FirstOrDefaultAsync(ct) ?? "";

        var destName = order.DestLocationType == LocationType.Warehouse
            ? await db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == order.DestLocationId).Select(w => w.Name).FirstOrDefaultAsync(ct) ?? ""
            : await db.Set<Domain.Entities.Store>().Where(s => s.Id == order.DestLocationId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "";

        var destAddress = order.DestLocationType == LocationType.Warehouse
            ? await db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == order.DestLocationId).Select(w => w.Address).FirstOrDefaultAsync(ct) ?? ""
            : await db.Set<Domain.Entities.Store>().Where(s => s.Id == order.DestLocationId).Select(s => s.Address).FirstOrDefaultAsync(ct) ?? "";

        var waybill = new Waybill
        {
            WaybillNumber = waybillNumber,
            TransferShipmentId = shipment.Id,
            WaybillDate = DateTime.UtcNow,
            WaybillType = WaybillType.Outgoing,
            SourceName = sourceName,
            SourceAddress = sourceAddress,
            DestName = destName,
            DestAddress = destAddress,
            VehiclePlate = shipment.VehiclePlate,
            DriverName = shipment.DriverName,
            Status = WaybillStatus.Created,
            TotalPackages = shipment.Lines.Count
        };

        foreach (var sl in shipment.Lines)
        {
            var productName = await db.Set<Domain.Catalog.Entities.Product>()
                .Where(p => p.Id == sl.ProductId).Select(p => p.Name).FirstOrDefaultAsync(ct) ?? "";
            var unitName = await db.Set<Domain.Catalog.Entities.ProductUnit>()
                .Where(u => u.Id == sl.UnitId).Select(u => u.Name).FirstOrDefaultAsync(ct) ?? "";

            waybill.Lines.Add(new WaybillLine
            {
                WaybillId = waybill.Id,
                TransferShipmentLineId = sl.Id,
                ProductId = sl.ProductId,
                ProductName = productName,
                UnitName = unitName,
                Quantity = sl.ShippedQuantity
            });
        }

        db.Set<Waybill>().Add(waybill);
    }

    private async Task<string> GenerateShipmentNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"TS-{year}%";
        var last = await db.Set<TransferShipment>()
            .Where(x => EF.Functions.Like(x.ShipmentNumber, pattern))
            .OrderByDescending(x => x.ShipmentNumber)
            .Select(x => x.ShipmentNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (last != null)
        {
            var parts = last.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var n)) seq = n + 1;
        }
        return $"TS-{year}{seq:D4}";
    }

    private async Task<string> GenerateWaybillNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"WB-{year}%";
        var last = await db.Set<Waybill>()
            .Where(x => EF.Functions.Like(x.WaybillNumber, pattern))
            .OrderByDescending(x => x.WaybillNumber)
            .Select(x => x.WaybillNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (last != null)
        {
            var parts = last.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var n)) seq = n + 1;
        }
        return $"WB-{year}{seq:D4}";
    }
}
