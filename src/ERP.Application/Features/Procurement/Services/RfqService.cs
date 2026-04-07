using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Domain.Entities;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Procurement.Services;

public class RfqService(DbContext db, ILogger<RfqService> logger) : IRfqService
{
    public async Task<PagedResult<RfqDto>> GetPagedAsync(RfqFilterRequest filter, CancellationToken ct)
    {
        var query = db.Set<RequestForQuotation>().AsNoTracking()
            .Where(x => !x.IsDeleted);

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.RfqNumber.Contains(filter.Search) || (x.Title != null && x.Title.Contains(filter.Search)));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new RfqDto(
                x.Id, x.RfqNumber, x.PurchaseRequestId, x.Title, x.Description,
                x.SubmissionDeadline, x.Status, x.CreatedByUser, x.CreatedAt, null,
                x.Suppliers.Select(s => new RfqSupplierDto(
                    s.Id, s.SupplierId, null, s.SentAt, s.ResponseStatus, null)).ToList()))
            .ToListAsync(ct);

        return new PagedResult<RfqDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = filter.PageNumber, PageSize = filter.PageSize
        };
    }

    public async Task<RfqDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var rfq = await db.Set<RequestForQuotation>().AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.Suppliers)
                .ThenInclude(s => s.QuotationResponse!)
                    .ThenInclude(r => r.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        return rfq is null ? null : MapToDto(rfq);
    }

    public async Task<RfqDto> CreateAsync(CreateRfqRequest request, CancellationToken ct)
    {
        var number = await GenerateNumberAsync(ct);

        var rfq = new RequestForQuotation
        {
            RfqNumber = number,
            PurchaseRequestId = request.PurchaseRequestId,
            Title = request.Title,
            Description = request.Description,
            SubmissionDeadline = request.SubmissionDeadline
        };

        foreach (var line in request.Lines)
        {
            rfq.Lines.Add(new RfqLine
            {
                RequestForQuotationId = rfq.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                Quantity = line.Quantity,
                Specifications = line.Specifications
            });
        }

        foreach (var supplierId in request.SupplierIds)
        {
            rfq.Suppliers.Add(new RfqSupplier
            {
                RequestForQuotationId = rfq.Id,
                SupplierId = supplierId
            });
        }

        db.Set<RequestForQuotation>().Add(rfq);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("RFQ {Number} created with {SupplierCount} suppliers", rfq.RfqNumber, request.SupplierIds.Count);
        return MapToDto(rfq);
    }

    public async Task<RfqDto> UpdateAsync(Guid id, UpdateRfqRequest request, CancellationToken ct)
    {
        var rfq = await db.Set<RequestForQuotation>()
            .Include(x => x.Lines)
            .Include(x => x.Suppliers)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"RFQ {id} not found");

        if (rfq.Status != RfqStatus.Draft)
            throw new InvalidOperationException("Only Draft RFQs can be updated");

        rfq.Title = request.Title;
        rfq.Description = request.Description;
        rfq.SubmissionDeadline = request.SubmissionDeadline;

        db.Set<RfqLine>().RemoveRange(rfq.Lines);
        rfq.Lines.Clear();
        foreach (var line in request.Lines)
        {
            rfq.Lines.Add(new RfqLine
            {
                RequestForQuotationId = rfq.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                Quantity = line.Quantity,
                Specifications = line.Specifications
            });
        }

        db.Set<RfqSupplier>().RemoveRange(rfq.Suppliers);
        rfq.Suppliers.Clear();
        foreach (var supplierId in request.SupplierIds)
        {
            rfq.Suppliers.Add(new RfqSupplier
            {
                RequestForQuotationId = rfq.Id,
                SupplierId = supplierId
            });
        }

        await db.SaveChangesAsync(ct);
        return MapToDto(rfq);
    }

    public async Task SendAsync(Guid id, CancellationToken ct)
    {
        var rfq = await db.Set<RequestForQuotation>()
            .Include(x => x.Suppliers)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"RFQ {id} not found");

        if (rfq.Status != RfqStatus.Draft)
            throw new InvalidOperationException("Only Draft RFQs can be sent");

        if (!rfq.Suppliers.Any())
            throw new InvalidOperationException("RFQ must have at least one supplier");

        rfq.Status = RfqStatus.Sent;
        foreach (var supplier in rfq.Suppliers)
            supplier.SentAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);
        logger.LogInformation("RFQ {Number} sent to {Count} suppliers", rfq.RfqNumber, rfq.Suppliers.Count);
    }

    public async Task CloseAsync(Guid id, CancellationToken ct)
    {
        var rfq = await db.Set<RequestForQuotation>()
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"RFQ {id} not found");

        if (rfq.Status != RfqStatus.Sent)
            throw new InvalidOperationException("Only Sent RFQs can be closed");

        rfq.Status = RfqStatus.Closed;
        await db.SaveChangesAsync(ct);
    }

    public async Task<QuotationResponseDto> CreateResponseAsync(Guid rfqId, Guid supplierId, CreateQuotationResponseRequest request, CancellationToken ct)
    {
        var rfqSupplier = await db.Set<RfqSupplier>()
            .FirstOrDefaultAsync(x => x.RequestForQuotationId == rfqId && x.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Supplier {supplierId} not found in RFQ {rfqId}");

        if (rfqSupplier.ResponseStatus == RfqSupplierResponseStatus.Responded)
            throw new InvalidOperationException("Supplier has already responded");

        var response = new QuotationResponse
        {
            RfqSupplierId = rfqSupplier.Id,
            ResponseDate = DateTime.UtcNow,
            ValidUntil = request.ValidUntil,
            DeliveryDays = request.DeliveryDays,
            PaymentTermDays = request.PaymentTermDays,
            Currency = request.Currency,
            Notes = request.Notes
        };

        decimal totalAmount = 0;
        foreach (var line in request.Lines)
        {
            var lineTotal = line.UnitPrice * line.Quantity;
            totalAmount += lineTotal;
            response.Lines.Add(new QuotationResponseLine
            {
                QuotationResponseId = response.Id,
                RfqLineId = line.RfqLineId,
                ProductId = line.ProductId,
                UnitPrice = line.UnitPrice,
                Quantity = line.Quantity,
                LineTotal = lineTotal,
                Notes = line.Notes
            });
        }

        response.TotalAmount = totalAmount;
        rfqSupplier.ResponseStatus = RfqSupplierResponseStatus.Responded;

        db.Set<QuotationResponse>().Add(response);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("Quotation response created for RFQ supplier {Id}", rfqSupplier.Id);
        return MapResponseToDto(response);
    }

    public async Task<QuotationResponseDto> UpdateResponseAsync(Guid responseId, CreateQuotationResponseRequest request, CancellationToken ct)
    {
        var response = await db.Set<QuotationResponse>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == responseId, ct)
            ?? throw new KeyNotFoundException($"Quotation response {responseId} not found");

        response.ValidUntil = request.ValidUntil;
        response.DeliveryDays = request.DeliveryDays;
        response.PaymentTermDays = request.PaymentTermDays;
        response.Currency = request.Currency;
        response.Notes = request.Notes;

        db.Set<QuotationResponseLine>().RemoveRange(response.Lines);
        response.Lines.Clear();

        decimal totalAmount = 0;
        foreach (var line in request.Lines)
        {
            var lineTotal = line.UnitPrice * line.Quantity;
            totalAmount += lineTotal;
            response.Lines.Add(new QuotationResponseLine
            {
                QuotationResponseId = response.Id,
                RfqLineId = line.RfqLineId,
                ProductId = line.ProductId,
                UnitPrice = line.UnitPrice,
                Quantity = line.Quantity,
                LineTotal = lineTotal,
                Notes = line.Notes
            });
        }
        response.TotalAmount = totalAmount;

        await db.SaveChangesAsync(ct);
        return MapResponseToDto(response);
    }

    public async Task<List<QuotationComparisonDto>> GetComparisonAsync(Guid rfqId, CancellationToken ct)
    {
        var rfq = await db.Set<RequestForQuotation>().AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.Suppliers)
                .ThenInclude(s => s.QuotationResponse!)
                    .ThenInclude(r => r.Lines)
            .FirstOrDefaultAsync(x => x.Id == rfqId && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"RFQ {rfqId} not found");

        var supplierNames = await db.Set<Supplier>().AsNoTracking()
            .Where(s => rfq.Suppliers.Select(rs => rs.SupplierId).Contains(s.Id))
            .ToDictionaryAsync(s => s.Id, s => s.Name, ct);

        var result = new List<QuotationComparisonDto>();

        foreach (var rfqLine in rfq.Lines)
        {
            var quotes = new List<SupplierQuoteDto>();

            foreach (var rfqSupplier in rfq.Suppliers.Where(s => s.QuotationResponse != null))
            {
                var responseLine = rfqSupplier.QuotationResponse!.Lines
                    .FirstOrDefault(l => l.RfqLineId == rfqLine.Id);

                if (responseLine != null)
                {
                    quotes.Add(new SupplierQuoteDto(
                        responseLine.Id,
                        rfqSupplier.SupplierId,
                        supplierNames.GetValueOrDefault(rfqSupplier.SupplierId),
                        responseLine.UnitPrice,
                        responseLine.Quantity,
                        responseLine.LineTotal,
                        rfqSupplier.QuotationResponse.DeliveryDays,
                        rfqSupplier.QuotationResponse.PaymentTermDays,
                        false));
                }
            }

            // Mark cheapest
            if (quotes.Count > 0)
            {
                var minPrice = quotes.Min(q => q.UnitPrice);
                quotes = quotes.Select(q => q with { IsCheapest = q.UnitPrice == minPrice }).ToList();
            }

            result.Add(new QuotationComparisonDto(
                rfqLine.Id, rfqLine.ProductId, null, rfqLine.Quantity, quotes));
        }

        return result;
    }

    public async Task<QuotationEvaluationDto> EvaluateAsync(Guid rfqId, CreateQuotationEvaluationRequest request, CancellationToken ct)
    {
        var rfq = await db.Set<RequestForQuotation>()
            .FirstOrDefaultAsync(x => x.Id == rfqId && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"RFQ {rfqId} not found");

        if (rfq.Status != RfqStatus.Closed)
            throw new InvalidOperationException("Only Closed RFQs can be evaluated");

        var evaluation = new QuotationEvaluation
        {
            RequestForQuotationId = rfqId,
            EvaluatedAt = DateTime.UtcNow,
            Notes = request.Notes
        };

        foreach (var line in request.Lines)
        {
            evaluation.Lines.Add(new QuotationEvaluationLine
            {
                QuotationEvaluationId = evaluation.Id,
                RfqLineId = line.RfqLineId,
                SelectedQuotationResponseLineId = line.SelectedQuotationResponseLineId,
                SelectionReason = line.SelectionReason,
                SelectionNotes = line.SelectionNotes
            });
        }

        rfq.Status = RfqStatus.Evaluated;
        db.Set<QuotationEvaluation>().Add(evaluation);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("RFQ {Number} evaluated", rfq.RfqNumber);
        return MapEvaluationToDto(evaluation);
    }

    public async Task<QuotationEvaluationDto?> GetEvaluationAsync(Guid rfqId, CancellationToken ct)
    {
        var evaluation = await db.Set<QuotationEvaluation>().AsNoTracking()
            .Include(x => x.Lines)
                .ThenInclude(l => l.SelectedQuotationResponseLine)
            .FirstOrDefaultAsync(x => x.RequestForQuotationId == rfqId, ct);

        return evaluation is null ? null : MapEvaluationToDto(evaluation);
    }

    public async Task<List<PurchaseOrderDto>> CreatePosFromEvaluationAsync(Guid rfqId, Guid warehouseId, CancellationToken ct)
    {
        var evaluation = await db.Set<QuotationEvaluation>()
            .Include(x => x.Lines)
                .ThenInclude(l => l.SelectedQuotationResponseLine)
                    .ThenInclude(rl => rl.QuotationResponse)
                        .ThenInclude(r => r.RfqSupplier)
            .FirstOrDefaultAsync(x => x.RequestForQuotationId == rfqId, ct)
            ?? throw new KeyNotFoundException($"Evaluation for RFQ {rfqId} not found");

        // Group by supplier
        var supplierGroups = evaluation.Lines
            .GroupBy(l => l.SelectedQuotationResponseLine.QuotationResponse.RfqSupplier.SupplierId);

        var createdPOs = new List<PurchaseOrderDto>();

        foreach (var group in supplierGroups)
        {
            var poNumber = await GeneratePoNumberAsync(ct);
            var firstResponse = group.First().SelectedQuotationResponseLine.QuotationResponse;

            var po = new PurchaseOrder
            {
                OrderNumber = poNumber,
                SupplierId = group.Key,
                WarehouseId = warehouseId,
                OrderDate = DateTime.UtcNow,
                PriceSource = PriceSource.Quotation,
                QuotationResponseId = firstResponse.Id,
                PurchaseRequestId = (await db.Set<RequestForQuotation>().FindAsync([rfqId], ct))?.PurchaseRequestId
            };

            decimal totalAmount = 0;
            foreach (var evalLine in group)
            {
                var rl = evalLine.SelectedQuotationResponseLine;
                var lineTotal = rl.UnitPrice * rl.Quantity;
                totalAmount += lineTotal;

                po.Lines.Add(new PurchaseOrderLine
                {
                    PurchaseOrderId = po.Id,
                    ProductId = rl.ProductId,
                    OrderedQuantity = rl.Quantity,
                    UnitPrice = rl.UnitPrice,
                    LineTotal = lineTotal,
                    QuotationResponseLineId = rl.Id
                });
            }

            po.TotalAmount = totalAmount;
            db.Set<PurchaseOrder>().Add(po);

            createdPOs.Add(new PurchaseOrderDto(
                po.Id, po.OrderNumber, po.SupplierId, null, po.WarehouseId, null,
                po.Status, po.OrderDate, po.ExpectedDeliveryDate, po.Notes, po.TotalAmount,
                po.PriceSource, po.QuotationResponseId, po.PurchaseContractId, null,
                po.PurchaseRequestId, null, null, po.CreatedAt, null));
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("Created {Count} POs from RFQ {RfqId} evaluation", createdPOs.Count, rfqId);

        return createdPOs;
    }

    private async Task<string> GenerateNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"RFQ-{year}";
        var lastNumber = await db.Set<RequestForQuotation>()
            .Where(x => x.RfqNumber.StartsWith(pattern))
            .OrderByDescending(x => x.RfqNumber)
            .Select(x => x.RfqNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber[pattern.Length..], out var last))
            seq = last + 1;
        return $"{pattern}{seq:D4}";
    }

    private async Task<string> GeneratePoNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"PO-{year}";
        var lastNumber = await db.Set<PurchaseOrder>()
            .Where(x => x.OrderNumber.StartsWith(pattern))
            .OrderByDescending(x => x.OrderNumber)
            .Select(x => x.OrderNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber[pattern.Length..], out var last))
            seq = last + 1;
        return $"{pattern}{seq:D4}";
    }

    private RfqDto MapToDto(RequestForQuotation rfq)
    {
        var lines = rfq.Lines.Select(l => new RfqLineDto(
            l.Id, l.ProductId, null, l.ProductVariantId, l.UnitId, null, l.Quantity, l.Specifications)).ToList();

        var suppliers = rfq.Suppliers.Select(s => new RfqSupplierDto(
            s.Id, s.SupplierId, null, s.SentAt, s.ResponseStatus,
            s.QuotationResponse != null ? MapResponseToDto(s.QuotationResponse) : null)).ToList();

        return new RfqDto(rfq.Id, rfq.RfqNumber, rfq.PurchaseRequestId, rfq.Title, rfq.Description,
            rfq.SubmissionDeadline, rfq.Status, rfq.CreatedByUser, rfq.CreatedAt, lines, suppliers);
    }

    private static QuotationResponseDto MapResponseToDto(QuotationResponse r)
    {
        var lines = r.Lines.Select(l => new QuotationResponseLineDto(
            l.Id, l.RfqLineId, l.ProductId, null, l.UnitPrice, l.Quantity, l.LineTotal, l.Notes)).ToList();

        return new QuotationResponseDto(r.Id, r.RfqSupplierId, r.ResponseDate, r.ValidUntil,
            r.DeliveryDays, r.PaymentTermDays, r.Currency, r.Notes, r.TotalAmount, lines);
    }

    private static QuotationEvaluationDto MapEvaluationToDto(QuotationEvaluation e)
    {
        var lines = e.Lines.Select(l => new QuotationEvaluationLineDto(
            l.Id, l.RfqLineId, null, l.SelectedQuotationResponseLineId, null,
            l.SelectedQuotationResponseLine?.UnitPrice ?? 0,
            l.SelectionReason, l.SelectionNotes)).ToList();

        return new QuotationEvaluationDto(e.Id, e.RequestForQuotationId, e.EvaluatedBy,
            e.EvaluatedAt, e.Notes, lines);
    }
}
