using ERP.Application.Features.Catalog.DTOs;
using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Catalog.Services;

public class VariantAttributeService(DbContext db) : IVariantAttributeService
{
    public async Task<List<VariantAttributeDto>> GetAllAsync(CancellationToken ct = default)
    {
        return await db.Set<ProductVariantAttribute>()
            .Include(a => a.Values.OrderBy(v => v.SortOrder))
            .OrderBy(a => a.SortOrder).ThenBy(a => a.Name)
            .Select(a => new VariantAttributeDto(
                a.Id, a.Name, a.SortOrder, a.IsActive,
                a.Values.Select(v => new VariantAttributeValueDto(v.Id, v.Value, v.SortOrder)).ToList()))
            .ToListAsync(ct);
    }

    public async Task<VariantAttributeDto> CreateAsync(CreateVariantAttributeRequest request, CancellationToken ct = default)
    {
        var entity = new ProductVariantAttribute
        {
            Name = request.Name, SortOrder = request.SortOrder, IsActive = request.IsActive
        };
        db.Set<ProductVariantAttribute>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new VariantAttributeDto(entity.Id, entity.Name, entity.SortOrder, entity.IsActive, []);
    }

    public async Task<VariantAttributeValueDto> AddValueAsync(Guid attributeId, CreateVariantAttributeValueRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<ProductVariantAttribute>().FindAsync([attributeId], ct)
            ?? throw new KeyNotFoundException($"VariantAttribute {attributeId} not found");

        var entity = new ProductVariantAttributeValue
        {
            AttributeId = attributeId, Value = request.Value, SortOrder = request.SortOrder
        };
        db.Set<ProductVariantAttributeValue>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new VariantAttributeValueDto(entity.Id, entity.Value, entity.SortOrder);
    }
}
