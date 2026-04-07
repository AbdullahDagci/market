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

public class TransferReceiptService(
    DbContext db,
    ICurrentUserService currentUser,
    IInventoryService inventoryService,
    ILogger<TransferReceiptService> logger) : ITransferReceiptService
{
    public async Task<PagedResult<TransferReceiptDto>> GetPagedAsync(int pageNumber, int pageSize, string? search = null, CancellationToken ct = default)
    {
        var query = db.Set<TransferReceipt>().AsNoTracking()
            .Include(x => x.TransferShipment)
            .AsQueryable();

        var totalCount = await query.CountAsync(ct);
        var entities = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var items = entities.Select(x => new TransferReceiptDto(
            x.Id, x.ReceiptNumber, x.TransferShipmentId, x.TransferShipment?.ShipmentNumber,
            x.WaybillId, x.ReceivedBy ?? "", x.ReceiptDate, x.Notes,
            x.HasDiscrepancy, x.CreatedAt, null, null)).ToList();

        return new PagedResult<TransferReceiptDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize,
        };
    }

    public async Task<TransferReceiptDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<TransferReceipt>()
            .AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.Discrepancy).ThenInclude(d => d!.Lines).ThenInclude(l => l.Actions)
            .Include(x => x.TransferShipment)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var lines = entity.Lines.Select(l => new TransferReceiptLineDto(
            l.Id, l.TransferShipmentLineId, l.ProductId,
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Code).FirstOrDefault(),
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Name).FirstOrDefault(),
            l.ProductVariantId, l.ExpectedQuantity, l.ReceivedQuantity, l.LotId)).ToList();

        TransferDiscrepancyDto? discrepancyDto = null;
        if (entity.Discrepancy != null)
        {
            var disc = entity.Discrepancy;
            discrepancyDto = new TransferDiscrepancyDto(
                disc.Id, disc.DiscrepancyNumber, disc.TransferReceiptId, entity.ReceiptNumber,
                disc.Status, disc.ResolvedBy, disc.ResolvedAt, disc.ResolutionNotes, disc.CreatedAt,
                disc.Lines.Select(dl => new TransferDiscrepancyLineDto(
                    dl.Id, dl.ProductId,
                    db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == dl.ProductId).Select(p => p.Code).FirstOrDefault(),
                    db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == dl.ProductId).Select(p => p.Name).FirstOrDefault(),
                    dl.ExpectedQuantity, dl.ReceivedQuantity, dl.DiscrepancyQuantity,
                    dl.DiscrepancyType, dl.Notes, dl.PhotoUrl,
                    dl.Actions.Select(a => new TransferDiscrepancyActionDto(
                        a.Id, a.ActionType, a.ActionBy, a.ActionAt, a.Notes, a.InventoryMovementId)).ToList()
                )).ToList());
        }

        return new TransferReceiptDto(
            entity.Id, entity.ReceiptNumber, entity.TransferShipmentId,
            entity.TransferShipment.ShipmentNumber, entity.WaybillId,
            entity.ReceivedBy, entity.ReceiptDate, entity.Notes,
            entity.HasDiscrepancy, entity.CreatedAt, lines, discrepancyDto);
    }

    public async Task<TransferReceiptDto> CreateAsync(Guid shipmentId, CreateReceiptRequest request, CancellationToken ct = default)
    {
        var shipment = await db.Set<TransferShipment>()
            .Include(x => x.Lines)
            .Include(x => x.TransferOrder).ThenInclude(o => o.Lines)
            .FirstOrDefaultAsync(x => x.Id == shipmentId, ct)
            ?? throw new InvalidOperationException("Shipment not found");

        var order = shipment.TransferOrder;

        var receiptNumber = await GenerateReceiptNumberAsync(ct);

        var receipt = new TransferReceipt
        {
            ReceiptNumber = receiptNumber,
            TransferShipmentId = shipmentId,
            WaybillId = request.WaybillId,
            ReceivedBy = currentUser.UserName ?? "system",
            ReceiptDate = DateTime.UtcNow,
            Notes = request.Notes
        };

        var hasDiscrepancy = false;

        foreach (var lineReq in request.Lines)
        {
            var shipmentLine = shipment.Lines.FirstOrDefault(l => l.Id == lineReq.TransferShipmentLineId)
                ?? throw new InvalidOperationException($"Shipment line {lineReq.TransferShipmentLineId} not found");

            receipt.Lines.Add(new TransferReceiptLine
            {
                TransferReceiptId = receipt.Id,
                TransferShipmentLineId = lineReq.TransferShipmentLineId,
                ProductId = shipmentLine.ProductId,
                ProductVariantId = shipmentLine.ProductVariantId,
                ExpectedQuantity = shipmentLine.ShippedQuantity,
                ReceivedQuantity = lineReq.ReceivedQuantity,
                LotId = lineReq.LotId ?? shipmentLine.LotId
            });

            if (lineReq.ReceivedQuantity != shipmentLine.ShippedQuantity)
                hasDiscrepancy = true;

            // Update order line received quantity
            var orderLine = order.Lines.FirstOrDefault(l => l.Id == shipmentLine.TransferOrderLineId);
            if (orderLine != null)
                orderLine.ReceivedQuantity += lineReq.ReceivedQuantity;
        }

        receipt.HasDiscrepancy = hasDiscrepancy;
        db.Set<TransferReceipt>().Add(receipt);

        // Create inventory movement — inbound to destination
        await inventoryService.CreateMovementAsync(new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.TransferReceipt,
            DocumentId = receipt.Id,
            DocumentNumber = receiptNumber,
            MovementDate = DateTime.UtcNow,
            LocationType = order.DestLocationType,
            LocationId = order.DestLocationId,
            Notes = $"Transfer receipt from shipment {shipment.ShipmentNumber}",
            Lines = receipt.Lines.Select(l => new CreateMovementLineRequest
            {
                ProductId = l.ProductId,
                ProductVariantId = l.ProductVariantId,
                LotId = l.LotId,
                Quantity = l.ReceivedQuantity, // positive = inbound
                UnitId = shipment.Lines.First(sl => sl.Id == l.TransferShipmentLineId).UnitId,
                UnitCost = 0
            }).ToList()
        }, ct);

        // Clear transit stock
        var transitRecords = await db.Set<InventoryTransit>()
            .Where(t => t.ShipmentDocumentId == shipmentId && t.Status == TransitStatus.InTransit)
            .ToListAsync(ct);

        foreach (var rl in receipt.Lines)
        {
            var transit = transitRecords.FirstOrDefault(t => t.ProductId == rl.ProductId && t.ProductVariantId == rl.ProductVariantId);
            if (transit != null)
            {
                transit.Quantity -= rl.ReceivedQuantity;
                if (transit.Quantity <= 0)
                    transit.Status = TransitStatus.Received;
            }
        }

        // Mark waybill as delivered
        if (request.WaybillId.HasValue)
        {
            var waybill = await db.Set<Waybill>().FirstOrDefaultAsync(w => w.Id == request.WaybillId.Value, ct);
            if (waybill != null)
            {
                waybill.Status = WaybillStatus.Delivered;
                waybill.DeliveredAt = DateTime.UtcNow;
                waybill.ReceivedByName = currentUser.UserName ?? "system";
            }
        }

        // Update order status
        var allLinesFullyReceived = order.Lines.All(l => l.ReceivedQuantity >= l.RequestedQuantity);
        var anyLineReceived = order.Lines.Any(l => l.ReceivedQuantity > 0);

        if (allLinesFullyReceived)
            order.Status = TransferOrderStatus.FullyReceived;
        else if (anyLineReceived)
            order.Status = TransferOrderStatus.PartiallyReceived;

        // Create discrepancy if needed
        if (hasDiscrepancy)
        {
            await CreateDiscrepancyAsync(receipt, ct);
        }

        // Update requisition fulfilled qty
        if (order.StoreRequisitionId.HasValue)
        {
            var requisition = await db.Set<StoreRequisition>()
                .Include(r => r.Lines)
                .FirstOrDefaultAsync(r => r.Id == order.StoreRequisitionId.Value, ct);

            if (requisition != null)
            {
                foreach (var orderLine in order.Lines)
                {
                    if (orderLine.StoreRequisitionLineId.HasValue)
                    {
                        var reqLine = requisition.Lines.FirstOrDefault(l => l.Id == orderLine.StoreRequisitionLineId.Value);
                        if (reqLine != null)
                            reqLine.FulfilledQuantity = orderLine.ReceivedQuantity;
                    }
                }

                var allFulfilled = requisition.Lines.All(l => l.FulfilledQuantity >= l.ApprovedQuantity);
                requisition.Status = allFulfilled ? RequisitionStatus.Fulfilled : RequisitionStatus.PartiallyFulfilled;
            }
        }

        await db.SaveChangesAsync(ct);

        logger.LogInformation("TransferReceipt {Number} created for shipment {ShipmentNumber}", receiptNumber, shipment.ShipmentNumber);
        return (await GetByIdAsync(receipt.Id, ct))!;
    }

    private async Task CreateDiscrepancyAsync(TransferReceipt receipt, CancellationToken ct)
    {
        var discNumber = await GenerateDiscrepancyNumberAsync(ct);

        var discrepancy = new TransferDiscrepancy
        {
            DiscrepancyNumber = discNumber,
            TransferReceiptId = receipt.Id,
            Status = DiscrepancyStatus.Open
        };

        foreach (var line in receipt.Lines.Where(l => l.ReceivedQuantity != l.ExpectedQuantity))
        {
            var discrepancyQty = line.ExpectedQuantity - line.ReceivedQuantity;
            var discType = discrepancyQty > 0 ? DiscrepancyType.Shortage : DiscrepancyType.Surplus;

            discrepancy.Lines.Add(new TransferDiscrepancyLine
            {
                TransferDiscrepancyId = discrepancy.Id,
                TransferReceiptLineId = line.Id,
                ProductId = line.ProductId,
                ExpectedQuantity = line.ExpectedQuantity,
                ReceivedQuantity = line.ReceivedQuantity,
                DiscrepancyQuantity = Math.Abs(discrepancyQty),
                DiscrepancyType = discType
            });
        }

        db.Set<TransferDiscrepancy>().Add(discrepancy);
    }

    private async Task<string> GenerateReceiptNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"TRC-{year}%";
        var last = await db.Set<TransferReceipt>()
            .Where(x => EF.Functions.Like(x.ReceiptNumber, pattern))
            .OrderByDescending(x => x.ReceiptNumber)
            .Select(x => x.ReceiptNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (last != null)
        {
            var parts = last.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var n)) seq = n + 1;
        }
        return $"TRC-{year}{seq:D4}";
    }

    private async Task<string> GenerateDiscrepancyNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"TD-{year}%";
        var last = await db.Set<TransferDiscrepancy>()
            .Where(x => EF.Functions.Like(x.DiscrepancyNumber, pattern))
            .OrderByDescending(x => x.DiscrepancyNumber)
            .Select(x => x.DiscrepancyNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (last != null)
        {
            var parts = last.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var n)) seq = n + 1;
        }
        return $"TD-{year}{seq:D4}";
    }
}
