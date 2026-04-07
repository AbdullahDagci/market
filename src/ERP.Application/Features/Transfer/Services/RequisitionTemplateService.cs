using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Transfer.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Transfer.Services;

public class RequisitionTemplateService(
    DbContext db,
    ICurrentUserService currentUser,
    ILogger<RequisitionTemplateService> logger) : IRequisitionTemplateService
{
    public async Task<PagedResult<TemplateListResponse>> GetPagedAsync(TemplateFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<RequisitionTemplate>().AsNoTracking().AsQueryable();

        if (filter.StoreId.HasValue)
            query = query.Where(x => x.StoreId == filter.StoreId.Value);
        if (filter.IsActive.HasValue)
            query = query.Where(x => x.IsActive == filter.IsActive.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.Name.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        query = filter.SortBy?.ToLowerInvariant() switch
        {
            "name" => filter.SortDescending ? query.OrderByDescending(x => x.Name) : query.OrderBy(x => x.Name),
            "usagecount" => filter.SortDescending ? query.OrderByDescending(x => x.UsageCount) : query.OrderBy(x => x.UsageCount),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };

        var items = await query
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new TemplateListResponse(
                x.Id, x.Name,
                db.Set<Domain.Entities.Store>().Where(s => s.Id == x.StoreId).Select(s => s.Name).FirstOrDefault() ?? "",
                x.Lines.Count,
                x.UsageCount,
                x.IsActive))
            .ToListAsync(ct);

        return new PagedResult<TemplateListResponse> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<TemplateResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<RequisitionTemplate>()
            .AsNoTracking()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var storeName = await db.Set<Domain.Entities.Store>().Where(s => s.Id == entity.StoreId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "";

        var lines = entity.Lines.OrderBy(l => l.SortOrder).Select(l => new TemplateLineResponse(
            l.Id, l.ProductId,
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Name).FirstOrDefault() ?? "",
            db.Set<Domain.Catalog.Entities.Product>().Where(p => p.Id == l.ProductId).Select(p => p.Code).FirstOrDefault() ?? "",
            l.ProductVariantId,
            l.ProductVariantId.HasValue
                ? db.Set<Domain.Catalog.Entities.ProductVariant>().Where(v => v.Id == l.ProductVariantId).Select(v => v.Name).FirstOrDefault()
                : null,
            l.UnitId,
            db.Set<Domain.Catalog.Entities.ProductUnit>().Where(u => u.Id == l.UnitId).Select(u => u.Name).FirstOrDefault() ?? "",
            l.DefaultQuantity, l.SortOrder)).ToList();

        return new TemplateResponse(
            entity.Id, entity.Name, entity.StoreId, storeName,
            entity.Description, entity.IsActive, entity.UsageCount, lines, entity.CreatedAt);
    }

    public async Task<TemplateResponse> CreateAsync(CreateTemplateRequest request, CancellationToken ct = default)
    {
        var entity = new RequisitionTemplate
        {
            Name = request.Name,
            StoreId = request.StoreId,
            Description = request.Description
        };

        foreach (var line in request.Lines)
        {
            entity.Lines.Add(new RequisitionTemplateLine
            {
                RequisitionTemplateId = entity.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                DefaultQuantity = line.DefaultQuantity,
                SortOrder = line.SortOrder
            });
        }

        db.Set<RequisitionTemplate>().Add(entity);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("RequisitionTemplate '{Name}' created for store {StoreId}", request.Name, request.StoreId);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task<TemplateResponse> UpdateAsync(Guid id, UpdateTemplateRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<RequisitionTemplate>().Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Template not found");

        entity.Name = request.Name;
        entity.Description = request.Description;
        entity.IsActive = request.IsActive;

        db.Set<RequisitionTemplateLine>().RemoveRange(entity.Lines);
        entity.Lines.Clear();

        foreach (var line in request.Lines)
        {
            entity.Lines.Add(new RequisitionTemplateLine
            {
                RequisitionTemplateId = entity.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                DefaultQuantity = line.DefaultQuantity,
                SortOrder = line.SortOrder
            });
        }

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<RequisitionTemplate>().Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Template not found");

        db.Set<RequisitionTemplateLine>().RemoveRange(entity.Lines);
        db.Set<RequisitionTemplate>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }

    public async Task<StoreRequisitionDto> CreateRequisitionFromTemplateAsync(Guid templateId, CancellationToken ct = default)
    {
        var template = await db.Set<RequisitionTemplate>()
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == templateId, ct)
            ?? throw new InvalidOperationException("Template not found");

        if (!template.IsActive)
            throw new InvalidOperationException("Template is not active");

        var number = await GenerateRequisitionNumberAsync(ct);

        var requisition = new StoreRequisition
        {
            RequisitionNumber = number,
            RequestingStoreId = template.StoreId,
            RequestedBy = currentUser.UserName ?? "system",
            RequestDate = DateTime.UtcNow,
            Priority = RequisitionPriority.Normal,
            Status = RequisitionStatus.Draft
        };

        foreach (var line in template.Lines.OrderBy(l => l.SortOrder))
        {
            requisition.Lines.Add(new StoreRequisitionLine
            {
                StoreRequisitionId = requisition.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                RequestedQuantity = line.DefaultQuantity
            });
        }

        template.UsageCount++;

        db.Set<StoreRequisition>().Add(requisition);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("StoreRequisition {Number} created from template '{TemplateName}'", number, template.Name);

        var storeName = await db.Set<Domain.Entities.Store>().Where(s => s.Id == template.StoreId).Select(s => s.Name).FirstOrDefaultAsync(ct);

        return new StoreRequisitionDto(
            requisition.Id, requisition.RequisitionNumber, requisition.RequestingStoreId, storeName,
            requisition.RequestedBy, requisition.RequestDate, requisition.Status, requisition.Priority,
            requisition.Notes, null, null, null, requisition.CreatedAt, null);
    }

    private async Task<string> GenerateRequisitionNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"SRQ-{year}%";
        var lastNumber = await db.Set<StoreRequisition>()
            .Where(x => EF.Functions.Like(x.RequisitionNumber, pattern))
            .OrderByDescending(x => x.RequisitionNumber)
            .Select(x => x.RequisitionNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null)
        {
            var parts = lastNumber.Split('-');
            if (parts.Length >= 2 && int.TryParse(parts.Last(), out var last))
                seq = last + 1;
        }

        return $"SRQ-{year}{seq:D4}";
    }
}
