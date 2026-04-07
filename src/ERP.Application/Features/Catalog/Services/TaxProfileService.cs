using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class TaxProfileService(DbContext db) : ITaxProfileService
{
    public async Task<PagedResult<TaxProfileDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<ProductTaxProfile>().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(t => t.Name.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderBy(t => t.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(t => new TaxProfileDto(t.Id, t.Name, t.TaxRate, t.Description))
            .ToListAsync(ct);

        return new PagedResult<TaxProfileDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = request.PageNumber, PageSize = request.PageSize
        };
    }

    public async Task<TaxProfileDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var e = await db.Set<ProductTaxProfile>().FindAsync([id], ct);
        return e is null ? null : new TaxProfileDto(e.Id, e.Name, e.TaxRate, e.Description);
    }

    public async Task<TaxProfileDto> CreateAsync(CreateTaxProfileRequest request, CancellationToken ct = default)
    {
        var entity = new ProductTaxProfile
        {
            Name = request.Name, TaxRate = request.TaxRate, Description = request.Description
        };
        db.Set<ProductTaxProfile>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new TaxProfileDto(entity.Id, entity.Name, entity.TaxRate, entity.Description);
    }

    public async Task<TaxProfileDto> UpdateAsync(Guid id, UpdateTaxProfileRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductTaxProfile>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"TaxProfile {id} not found");

        entity.Name = request.Name;
        entity.TaxRate = request.TaxRate;
        entity.Description = request.Description;
        await db.SaveChangesAsync(ct);
        return new TaxProfileDto(entity.Id, entity.Name, entity.TaxRate, entity.Description);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductTaxProfile>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"TaxProfile {id} not found");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
}
