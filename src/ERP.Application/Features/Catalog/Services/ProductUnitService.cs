using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class ProductUnitService(DbContext db) : IProductUnitService
{
    public async Task<PagedResult<ProductUnitDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<ProductUnit>().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(u => u.Name.Contains(request.Search) || u.Symbol.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderBy(u => u.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(u => new ProductUnitDto(u.Id, u.Name, u.Symbol, u.IsDecimal, u.IsActive))
            .ToListAsync(ct);

        return new PagedResult<ProductUnitDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = request.PageNumber, PageSize = request.PageSize
        };
    }

    public async Task<ProductUnitDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var e = await db.Set<ProductUnit>().FindAsync([id], ct);
        return e is null ? null : new ProductUnitDto(e.Id, e.Name, e.Symbol, e.IsDecimal, e.IsActive);
    }

    public async Task<List<ProductUnitLookupDto>> GetLookupAsync(CancellationToken ct = default)
    {
        return await db.Set<ProductUnit>()
            .Where(u => u.IsActive)
            .OrderBy(u => u.Name)
            .Select(u => new ProductUnitLookupDto(u.Id, u.Name, u.Symbol, u.IsDecimal))
            .ToListAsync(ct);
    }

    public async Task<ProductUnitDto> CreateAsync(CreateProductUnitRequest request, CancellationToken ct = default)
    {
        var entity = new ProductUnit
        {
            Name = request.Name, Symbol = request.Symbol,
            IsDecimal = request.IsDecimal, IsActive = request.IsActive
        };
        db.Set<ProductUnit>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new ProductUnitDto(entity.Id, entity.Name, entity.Symbol, entity.IsDecimal, entity.IsActive);
    }

    public async Task<ProductUnitDto> UpdateAsync(Guid id, UpdateProductUnitRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductUnit>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"ProductUnit {id} not found");

        entity.Name = request.Name;
        entity.Symbol = request.Symbol;
        entity.IsDecimal = request.IsDecimal;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);
        return new ProductUnitDto(entity.Id, entity.Name, entity.Symbol, entity.IsDecimal, entity.IsActive);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductUnit>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"ProductUnit {id} not found");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
}
