using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class BrandService(DbContext db) : IBrandService
{
    public async Task<PagedResult<BrandDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<Brand>().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(b => b.Name.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderBy(b => b.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(b => new BrandDto(b.Id, b.Name, b.IsActive))
            .ToListAsync(ct);

        return new PagedResult<BrandDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<BrandDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Brand>().FindAsync([id], ct);
        return entity is null ? null : new BrandDto(entity.Id, entity.Name, entity.IsActive);
    }

    public async Task<List<BrandLookupDto>> GetLookupAsync(CancellationToken ct = default)
    {
        return await db.Set<Brand>()
            .Where(b => b.IsActive)
            .OrderBy(b => b.Name)
            .Select(b => new BrandLookupDto(b.Id, b.Name))
            .ToListAsync(ct);
    }

    public async Task<BrandDto> CreateAsync(CreateBrandRequest request, CancellationToken ct = default)
    {
        var entity = new Brand { Name = request.Name, IsActive = request.IsActive };
        db.Set<Brand>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new BrandDto(entity.Id, entity.Name, entity.IsActive);
    }

    public async Task<BrandDto> UpdateAsync(Guid id, UpdateBrandRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Brand>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Brand {id} not found");

        entity.Name = request.Name;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);
        return new BrandDto(entity.Id, entity.Name, entity.IsActive);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Brand>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Brand {id} not found");

        var hasProducts = await db.Set<Product>().AnyAsync(p => p.BrandId == id, ct);
        if (hasProducts)
            throw new InvalidOperationException("Cannot delete brand with products");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
}
