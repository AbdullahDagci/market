using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class CategoryService(DbContext db) : ICategoryService
{
    public async Task<List<CategoryDto>> GetTreeAsync(CancellationToken ct = default)
    {
        var all = await db.Set<Category>()
            .OrderBy(c => c.SortOrder).ThenBy(c => c.Name)
            .ToListAsync(ct);

        return BuildTree(all, null);
    }

    public async Task<CategoryDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Category>()
            .Include(c => c.ParentCategory)
            .FirstOrDefaultAsync(c => c.Id == id, ct);

        return entity is null ? null : MapToDto(entity);
    }

    public async Task<List<CategoryLookupDto>> GetLookupAsync(CancellationToken ct = default)
    {
        return await db.Set<Category>()
            .Where(c => c.IsActive)
            .Include(c => c.ParentCategory)
            .OrderBy(c => c.SortOrder).ThenBy(c => c.Name)
            .Select(c => new CategoryLookupDto(c.Id, c.Name, c.ParentCategory != null ? c.ParentCategory.Name : null))
            .ToListAsync(ct);
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryRequest request, CancellationToken ct = default)
    {
        if (request.ParentCategoryId.HasValue)
            await ValidateParentDepth(request.ParentCategoryId.Value, ct);

        var entity = new Category
        {
            Name = request.Name,
            ParentCategoryId = request.ParentCategoryId,
            SortOrder = request.SortOrder,
            IsActive = request.IsActive
        };

        db.Set<Category>().Add(entity);
        await db.SaveChangesAsync(ct);

        return MapToDto(entity);
    }

    public async Task<CategoryDto> UpdateAsync(Guid id, UpdateCategoryRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Category>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Category {id} not found");

        if (request.ParentCategoryId.HasValue && request.ParentCategoryId != entity.ParentCategoryId)
            await ValidateParentDepth(request.ParentCategoryId.Value, ct, id);

        entity.Name = request.Name;
        entity.ParentCategoryId = request.ParentCategoryId;
        entity.SortOrder = request.SortOrder;
        entity.IsActive = request.IsActive;

        await db.SaveChangesAsync(ct);
        return MapToDto(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Category>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Category {id} not found");

        var hasChildren = await db.Set<Category>().AnyAsync(c => c.ParentCategoryId == id, ct);
        if (hasChildren)
            throw new InvalidOperationException("Cannot delete category with sub-categories");

        var hasProducts = await db.Set<Product>().AnyAsync(p => p.CategoryId == id, ct);
        if (hasProducts)
            throw new InvalidOperationException("Cannot delete category with products");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    private async Task ValidateParentDepth(Guid parentId, CancellationToken ct, Guid? excludeId = null)
    {
        var parent = await db.Set<Category>().FindAsync([parentId], ct)
            ?? throw new KeyNotFoundException($"Parent category {parentId} not found");

        int depth = 1;
        var currentParentId = parent.ParentCategoryId;
        while (currentParentId.HasValue)
        {
            if (currentParentId == excludeId)
                throw new InvalidOperationException("Circular reference detected");

            depth++;
            if (depth >= 3)
                throw new InvalidOperationException("Category hierarchy cannot exceed 3 levels");

            var ancestor = await db.Set<Category>().FindAsync([currentParentId], ct);
            currentParentId = ancestor?.ParentCategoryId;
        }
    }

    private static List<CategoryDto> BuildTree(List<Category> all, Guid? parentId)
    {
        return all
            .Where(c => c.ParentCategoryId == parentId)
            .Select(c => new CategoryDto(
                c.Id, c.Name, c.ParentCategoryId, null,
                c.SortOrder, c.IsActive,
                BuildTree(all, c.Id)))
            .ToList();
    }

    private static CategoryDto MapToDto(Category c) =>
        new(c.Id, c.Name, c.ParentCategoryId,
            c.ParentCategory?.Name, c.SortOrder, c.IsActive, null);
}
