using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Procurement.Services;

public class PurchaseRequestService(DbContext db, ILogger<PurchaseRequestService> logger) : IPurchaseRequestService
{
    public async Task<PagedResult<PurchaseRequestDto>> GetPagedAsync(PurchaseRequestFilterRequest filter, CancellationToken ct)
    {
        var query = db.Set<PurchaseRequest>().AsNoTracking()
            .Where(x => !x.IsDeleted);

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.Priority.HasValue)
            query = query.Where(x => x.Priority == filter.Priority.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.RequestNumber.Contains(filter.Search) || (x.RequestedBy != null && x.RequestedBy.Contains(filter.Search)));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new PurchaseRequestDto(
                x.Id, x.RequestNumber, x.RequestedBy, x.DepartmentOrStore, x.RequestDate,
                x.Status, x.Priority, x.Notes, x.ApprovedBy, x.ApprovedAt, x.RejectionReason,
                x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<PurchaseRequestDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = filter.PageNumber, PageSize = filter.PageSize
        };
    }

    public async Task<PurchaseRequestDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var pr = await db.Set<PurchaseRequest>().AsNoTracking()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        return pr is null ? null : MapToDto(pr);
    }

    public async Task<PurchaseRequestDto> CreateAsync(CreatePurchaseRequestRequest request, CancellationToken ct)
    {
        var number = await GenerateNumberAsync("PR", ct);

        var pr = new PurchaseRequest
        {
            RequestNumber = number,
            RequestedBy = request.RequestedBy,
            DepartmentOrStore = request.DepartmentOrStore,
            RequestDate = DateTime.UtcNow,
            Priority = request.Priority,
            Notes = request.Notes
        };

        foreach (var line in request.Lines)
        {
            pr.Lines.Add(new PurchaseRequestLine
            {
                PurchaseRequestId = pr.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.RequestedQuantity,
                Notes = line.Notes
            });
        }

        db.Set<PurchaseRequest>().Add(pr);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("Purchase request {Number} created", pr.RequestNumber);
        return MapToDto(pr);
    }

    public async Task<PurchaseRequestDto> UpdateAsync(Guid id, UpdatePurchaseRequestRequest request, CancellationToken ct)
    {
        var pr = await db.Set<PurchaseRequest>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase request {id} not found");

        if (pr.Status != PurchaseRequestStatus.Draft)
            throw new InvalidOperationException("Only Draft purchase requests can be updated");

        pr.RequestedBy = request.RequestedBy;
        pr.DepartmentOrStore = request.DepartmentOrStore;
        pr.Priority = request.Priority;
        pr.Notes = request.Notes;

        // Replace lines
        db.Set<PurchaseRequestLine>().RemoveRange(pr.Lines);
        pr.Lines.Clear();

        foreach (var line in request.Lines)
        {
            pr.Lines.Add(new PurchaseRequestLine
            {
                PurchaseRequestId = pr.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.RequestedQuantity,
                Notes = line.Notes
            });
        }

        await db.SaveChangesAsync(ct);
        return MapToDto(pr);
    }

    public async Task SubmitAsync(Guid id, CancellationToken ct)
    {
        var pr = await GetEntityAsync(id, ct);
        if (pr.Status != PurchaseRequestStatus.Draft)
            throw new InvalidOperationException("Only Draft purchase requests can be submitted");

        pr.Status = PurchaseRequestStatus.Submitted;
        await db.SaveChangesAsync(ct);
    }

    public async Task ApproveAsync(Guid id, CancellationToken ct)
    {
        var pr = await GetEntityAsync(id, ct);
        if (pr.Status != PurchaseRequestStatus.Submitted)
            throw new InvalidOperationException("Only Submitted purchase requests can be approved");

        pr.Status = PurchaseRequestStatus.Approved;
        pr.ApprovedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct)
    {
        var pr = await GetEntityAsync(id, ct);
        if (pr.Status != PurchaseRequestStatus.Draft)
            throw new InvalidOperationException("Sadece taslak durumdaki talepler silinebilir.");
        db.Set<PurchaseRequest>().Remove(pr);
        await db.SaveChangesAsync(ct);
    }

    public async Task RejectAsync(Guid id, RejectPurchaseRequestRequest request, CancellationToken ct)
    {
        var pr = await GetEntityAsync(id, ct);
        if (pr.Status != PurchaseRequestStatus.Submitted)
            throw new InvalidOperationException("Only Submitted purchase requests can be rejected");

        pr.Status = PurchaseRequestStatus.Rejected;
        pr.RejectionReason = request.RejectionReason;
        await db.SaveChangesAsync(ct);
    }

    public async Task<RfqDto> ConvertToRfqAsync(Guid id, CancellationToken ct)
    {
        var pr = await db.Set<PurchaseRequest>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase request {id} not found");

        if (pr.Status != PurchaseRequestStatus.Approved)
            throw new InvalidOperationException("Only Approved purchase requests can be converted to RFQ");

        var rfqNumber = await GenerateNumberAsync("RFQ", ct);
        var rfq = new RequestForQuotation
        {
            RfqNumber = rfqNumber,
            PurchaseRequestId = pr.Id,
            Title = $"RFQ from {pr.RequestNumber}"
        };

        foreach (var line in pr.Lines)
        {
            rfq.Lines.Add(new RfqLine
            {
                RequestForQuotationId = rfq.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                Quantity = line.RequestedQuantity
            });
        }

        pr.Status = PurchaseRequestStatus.Converted;
        db.Set<RequestForQuotation>().Add(rfq);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("PR {PRNumber} converted to RFQ {RFQNumber}", pr.RequestNumber, rfq.RfqNumber);

        return new RfqDto(rfq.Id, rfq.RfqNumber, rfq.PurchaseRequestId, rfq.Title, rfq.Description,
            rfq.SubmissionDeadline, rfq.Status, rfq.CreatedByUser, rfq.CreatedAt, null, null);
    }

    public async Task<PurchaseOrderDto> ConvertToPoAsync(Guid id, CreatePurchaseOrderRequest request, CancellationToken ct)
    {
        var pr = await GetEntityAsync(id, ct);
        if (pr.Status != PurchaseRequestStatus.Approved)
            throw new InvalidOperationException("Only Approved purchase requests can be converted to PO");

        request.PurchaseRequestId = id;
        // Delegate PO creation to the PO service will be called from controller
        // For now, mark as converted
        pr.Status = PurchaseRequestStatus.Converted;
        await db.SaveChangesAsync(ct);

        // Return a placeholder - actual PO creation handled by controller calling IPurchaseOrderService
        return null!;
    }

    private async Task<PurchaseRequest> GetEntityAsync(Guid id, CancellationToken ct)
    {
        return await db.Set<PurchaseRequest>()
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Purchase request {id} not found");
    }

    private async Task<string> GenerateNumberAsync(string prefix, CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"{prefix}-{year}";

        string? lastNumber;
        if (prefix == "RFQ")
        {
            lastNumber = await db.Set<RequestForQuotation>()
                .Where(x => x.RfqNumber.StartsWith(pattern))
                .OrderByDescending(x => x.RfqNumber)
                .Select(x => x.RfqNumber)
                .FirstOrDefaultAsync(ct);
        }
        else
        {
            lastNumber = await db.Set<PurchaseRequest>()
                .Where(x => x.RequestNumber.StartsWith(pattern))
                .OrderByDescending(x => x.RequestNumber)
                .Select(x => x.RequestNumber)
                .FirstOrDefaultAsync(ct);
        }

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber[(pattern.Length)..], out var last))
            seq = last + 1;

        return $"{pattern}{seq:D4}";
    }

    private PurchaseRequestDto MapToDto(PurchaseRequest pr)
    {
        var lines = pr.Lines.Select(l => new PurchaseRequestLineDto(
            l.Id, l.ProductId, null, l.ProductVariantId, l.UnitId, null, l.RequestedQuantity, l.Notes)).ToList();

        return new PurchaseRequestDto(
            pr.Id, pr.RequestNumber, pr.RequestedBy, pr.DepartmentOrStore, pr.RequestDate,
            pr.Status, pr.Priority, pr.Notes, pr.ApprovedBy, pr.ApprovedAt, pr.RejectionReason,
            pr.CreatedAt, lines);
    }
}
