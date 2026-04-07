using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using ERP.Domain.Inventory.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Procurement.Services;

public class GoodsReceiptService(
    DbContext db,
    IInventoryService inventoryService,
    ILogger<GoodsReceiptService> logger) : IGoodsReceiptService
{
    private const decimal DefaultTolerancePercent = 1.10m; // 110%

    public async Task<PagedResult<GoodsReceiptDto>> GetAllPagedAsync(int pageNumber, int pageSize, string? search = null, CancellationToken ct = default)
    {
        var query = db.Set<GoodsReceipt>().AsNoTracking().Include(x => x.PurchaseOrder).AsQueryable();
        var totalCount = await query.CountAsync(ct);
        var entities = await query.OrderByDescending(x => x.CreatedAt).Skip((pageNumber - 1) * pageSize).Take(pageSize).ToListAsync(ct);
        var items = entities.Select(x => new GoodsReceiptDto(x.Id, x.GrNumber, x.PurchaseOrderId, x.PurchaseOrder?.OrderNumber, x.WarehouseId, x.WarehouseLocationId, x.ReceiptDate, x.ReceivedBy, x.Notes, x.CreatedAt, null)).ToList();
        return new PagedResult<GoodsReceiptDto> { Items = items, TotalCount = totalCount, PageNumber = pageNumber, PageSize = pageSize };
    }

    public async Task<PagedResult<GoodsReceiptDto>> GetByPurchaseOrderPagedAsync(Guid purchaseOrderId, GoodsReceiptFilterRequest filter, CancellationToken ct)
    {
        var query = db.Set<GoodsReceipt>().AsNoTracking()
            .Where(x => x.PurchaseOrderId == purchaseOrderId);

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(x => x.ReceiptDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Include(x => x.Lines)
            .Select(x => MapToDto(x))
            .ToListAsync(ct);

        return new PagedResult<GoodsReceiptDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = filter.PageNumber, PageSize = filter.PageSize
        };
    }

    public async Task<GoodsReceiptDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var gr = await db.Set<GoodsReceipt>().AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.PurchaseOrder)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        return gr is null ? null : MapToDto(gr);
    }

    public async Task<GoodsReceiptDto> CreateAsync(Guid purchaseOrderId, CreateGoodsReceiptRequest request, CancellationToken ct)
    {
        var po = await db.Set<PurchaseOrder>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == purchaseOrderId && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase order {purchaseOrderId} not found");

        if (po.Status == PurchaseOrderStatus.Draft)
            throw new InvalidOperationException("Cannot receive goods for an unapproved PO");
        if (po.Status == PurchaseOrderStatus.Cancelled)
            throw new InvalidOperationException("Cannot receive goods for a cancelled PO");
        if (po.Status == PurchaseOrderStatus.Closed)
            throw new InvalidOperationException("Cannot receive goods for a closed PO");

        // Validate tolerance
        foreach (var grLine in request.Lines)
        {
            var poLine = po.Lines.FirstOrDefault(l => l.Id == grLine.PurchaseOrderLineId)
                ?? throw new KeyNotFoundException($"PO line {grLine.PurchaseOrderLineId} not found");

            var maxAllowed = poLine.OrderedQuantity * DefaultTolerancePercent;
            var totalAfterReceipt = poLine.ReceivedQuantity + grLine.ReceivedQuantity;

            if (totalAfterReceipt > maxAllowed)
                throw new InvalidOperationException(
                    $"Tolerance exceeded for product. Max allowed: {maxAllowed:F2}, total after receipt: {totalAfterReceipt:F2}");
        }

        var grNumber = await GenerateNumberAsync(ct);
        var gr = new GoodsReceipt
        {
            GrNumber = grNumber,
            PurchaseOrderId = purchaseOrderId,
            WarehouseId = po.WarehouseId,
            WarehouseLocationId = request.WarehouseLocationId,
            ReceiptDate = DateTime.UtcNow,
            Notes = request.Notes
        };

        var movementLines = new List<CreateMovementLineRequest>();

        foreach (var grLine in request.Lines)
        {
            var poLine = po.Lines.First(l => l.Id == grLine.PurchaseOrderLineId);

            var receiptLine = new GoodsReceiptLine
            {
                GoodsReceiptId = gr.Id,
                PurchaseOrderLineId = grLine.PurchaseOrderLineId,
                ProductId = poLine.ProductId,
                ProductVariantId = poLine.ProductVariantId,
                ReceivedQuantity = grLine.ReceivedQuantity,
                UnitId = poLine.UnitId,
                UnitPrice = poLine.UnitPrice,
                LotNumber = grLine.LotNumber,
                ExpiryDate = grLine.ExpiryDate
            };
            gr.Lines.Add(receiptLine);

            // Update PO line received quantity
            poLine.ReceivedQuantity += grLine.ReceivedQuantity;

            // Prepare inventory movement line
            movementLines.Add(new CreateMovementLineRequest
            {
                ProductId = poLine.ProductId,
                ProductVariantId = poLine.ProductVariantId,
                Quantity = grLine.ReceivedQuantity,
                UnitId = poLine.UnitId,
                UnitCost = poLine.UnitPrice,
                LotNumber = grLine.LotNumber,
                LotExpiryDate = grLine.ExpiryDate
            });
        }

        // Invoice reference
        if (request.InvoiceReference != null)
        {
            gr.InvoiceReferences.Add(new SupplierInvoiceReference
            {
                GoodsReceiptId = gr.Id,
                InvoiceNumber = request.InvoiceReference.InvoiceNumber,
                InvoiceDate = request.InvoiceReference.InvoiceDate,
                InvoiceAmount = request.InvoiceReference.InvoiceAmount
            });
        }

        db.Set<GoodsReceipt>().Add(gr);

        // Update PO status
        UpdatePurchaseOrderStatus(po);

        await db.SaveChangesAsync(ct);

        // Create inventory movement (GoodsReceipt type)
        await inventoryService.CreateMovementAsync(new CreateMovementRequest
        {
            DocumentType = InventoryDocumentType.GoodsReceipt,
            DocumentId = gr.Id,
            DocumentNumber = gr.GrNumber,
            MovementDate = gr.ReceiptDate,
            LocationType = LocationType.Warehouse,
            LocationId = po.WarehouseId,
            Notes = $"Goods receipt for PO {po.OrderNumber}",
            Lines = movementLines
        }, ct);

        logger.LogInformation("Goods receipt {GRNumber} created for PO {PONumber} with {LineCount} lines",
            gr.GrNumber, po.OrderNumber, gr.Lines.Count);

        return MapToDto(gr);
    }

    private static void UpdatePurchaseOrderStatus(PurchaseOrder po)
    {
        var allFullyReceived = po.Lines.All(l => l.ReceivedQuantity >= l.OrderedQuantity);
        var anyReceived = po.Lines.Any(l => l.ReceivedQuantity > 0);

        if (allFullyReceived)
            po.Status = PurchaseOrderStatus.FullyReceived;
        else if (anyReceived)
            po.Status = PurchaseOrderStatus.PartiallyReceived;
    }

    private async Task<string> GenerateNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"GR-{year}";
        var lastNumber = await db.Set<GoodsReceipt>()
            .Where(x => x.GrNumber.StartsWith(pattern))
            .OrderByDescending(x => x.GrNumber)
            .Select(x => x.GrNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber[pattern.Length..], out var last))
            seq = last + 1;
        return $"{pattern}{seq:D4}";
    }

    private static GoodsReceiptDto MapToDto(GoodsReceipt gr)
    {
        var lines = gr.Lines.Select(l => new GoodsReceiptLineDto(
            l.Id, l.PurchaseOrderLineId, l.ProductId, null, l.ProductVariantId,
            l.ReceivedQuantity, l.UnitId, l.UnitPrice, l.LotNumber, l.ExpiryDate)).ToList();

        return new GoodsReceiptDto(
            gr.Id, gr.GrNumber, gr.PurchaseOrderId, gr.PurchaseOrder?.OrderNumber,
            gr.WarehouseId, gr.WarehouseLocationId, gr.ReceiptDate, gr.ReceivedBy,
            gr.Notes, gr.CreatedAt, lines);
    }
}
