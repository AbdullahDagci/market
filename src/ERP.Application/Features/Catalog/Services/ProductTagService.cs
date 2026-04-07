using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class ProductTagService(DbContext db) : IProductTagService
{
    public async Task<List<ProductTagDto>> GetAllAsync(CancellationToken ct = default)
    {
        return await db.Set<ProductTag>()
            .OrderBy(t => t.Name)
            .Select(t => new ProductTagDto(t.Id, t.Name, t.Color))
            .ToListAsync(ct);
    }

    public async Task<List<ProductTagLookupDto>> GetLookupAsync(CancellationToken ct = default)
    {
        return await db.Set<ProductTag>()
            .Where(t => t.IsActive)
            .OrderBy(t => t.Name)
            .Select(t => new ProductTagLookupDto(t.Id, t.Name, t.Color))
            .ToListAsync(ct);
    }

    public async Task<ProductTagDto> CreateAsync(CreateProductTagRequest request, CancellationToken ct = default)
    {
        var entity = new ProductTag { Name = request.Name, Color = request.Color, IsActive = request.IsActive };
        db.Set<ProductTag>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new ProductTagDto(entity.Id, entity.Name, entity.Color);
    }

    public async Task<ProductTagDto> UpdateAsync(Guid id, UpdateProductTagRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<ProductTag>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"ProductTag {id} not found");

        entity.Name = request.Name;
        entity.Color = request.Color;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);
        return new ProductTagDto(entity.Id, entity.Name, entity.Color);
    }
}
