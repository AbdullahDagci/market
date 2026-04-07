using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;
using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Customers.Services;

public class CardCategoryService(DbContext dbContext) : ICardCategoryService
{
    private DbSet<CardCategory> Categories => dbContext.Set<CardCategory>();

    public async Task<CardCategoryResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Categories.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Card category with id '{id}' not found.");
        return MapToResponse(entity);
    }

    public async Task<PagedResult<CardCategoryResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Categories.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(c => c.Name.ToLower().Contains(search));
        }

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderBy(c => c.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new CardCategoryResponse(c.Id, c.Name, c.Color, c.DiscountRate, c.IsLoadable,
                c.MinLoadAmount, c.MaxLoadAmount, c.MaxBalance, c.ValidityMonths))
            .ToListAsync(ct);

        return new PagedResult<CardCategoryResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<CardCategoryResponse> CreateAsync(CreateCardCategoryRequest request, CancellationToken ct = default)
    {
        var entity = new CardCategory
        {
            Name = request.Name,
            Color = request.Color,
            DiscountRate = request.DiscountRate,
            IsLoadable = request.IsLoadable,
            MinLoadAmount = request.MinLoadAmount,
            MaxLoadAmount = request.MaxLoadAmount,
            MaxBalance = request.MaxBalance,
            ValidityMonths = request.ValidityMonths
        };

        Categories.Add(entity);
        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task<CardCategoryResponse> UpdateAsync(Guid id, UpdateCardCategoryRequest request, CancellationToken ct = default)
    {
        var entity = await Categories.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Card category with id '{id}' not found.");

        entity.Name = request.Name;
        entity.Color = request.Color;
        entity.DiscountRate = request.DiscountRate;
        entity.IsLoadable = request.IsLoadable;
        entity.MinLoadAmount = request.MinLoadAmount;
        entity.MaxLoadAmount = request.MaxLoadAmount;
        entity.MaxBalance = request.MaxBalance;
        entity.ValidityMonths = request.ValidityMonths;

        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Categories.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Card category with id '{id}' not found.");

        if (await dbContext.Set<CustomerCard>().AnyAsync(c => c.CardCategoryId == id, ct))
            throw new InvalidOperationException("Cannot delete category that has cards.");

        Categories.Remove(entity);
        await dbContext.SaveChangesAsync(ct);
    }

    private static CardCategoryResponse MapToResponse(CardCategory c) => new(
        c.Id, c.Name, c.Color, c.DiscountRate, c.IsLoadable,
        c.MinLoadAmount, c.MaxLoadAmount, c.MaxBalance, c.ValidityMonths);
}
