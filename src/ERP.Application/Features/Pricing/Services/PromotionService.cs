using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Domain.Features.Pricing.Entities;
using ERP.Domain.Features.Pricing.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Pricing.Services;

public class PromotionService(DbContext db) : IPromotionService
{
    public async Task<PagedResult<PromotionDto>> GetPagedAsync(PagedRequest request, PromotionStatus? status = null, CancellationToken ct = default)
    {
        var query = db.Set<Promotion>().AsQueryable();
        if (status.HasValue) query = query.Where(x => x.Status == status.Value);
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.Name.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new PromotionDto(x.Id, x.Name, x.Description, x.Type, x.Status, x.StartDate, x.EndDate, x.StoreScope, x.Priority, x.IsStackable))
            .ToListAsync(ct);

        return new PagedResult<PromotionDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<PromotionDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<Promotion>()
            .Include(x => x.Rules)
            .Where(x => x.Id == id)
            .Select(x => new PromotionDetailDto(
                x.Id, x.Name, x.Description, x.Type, x.Status, x.StartDate, x.EndDate, x.StoreScope, x.Priority, x.IsStackable,
                x.Rules.Select(r => new PromotionRuleDto(r.Id, r.PromotionId, r.ProductId, r.CategoryId, r.DiscountPercent, r.DiscountAmount, r.BuyQuantity, r.GetQuantity, r.MinPurchaseAmount)).ToList()))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<PromotionDto> CreateAsync(CreatePromotionRequest request, CancellationToken ct = default)
    {
        var entity = new Promotion
        {
            Name = request.Name,
            Description = request.Description,
            Type = request.Type,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            StoreScope = request.StoreScope,
            Priority = request.Priority,
            IsStackable = request.IsStackable
        };
        db.Set<Promotion>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new PromotionDto(entity.Id, entity.Name, entity.Description, entity.Type, entity.Status, entity.StartDate, entity.EndDate, entity.StoreScope, entity.Priority, entity.IsStackable);
    }

    public async Task<PromotionDto> UpdateAsync(Guid id, UpdatePromotionRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Promotion>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Promotion {id} not found");

        entity.Name = request.Name;
        entity.Description = request.Description;
        entity.Type = request.Type;
        entity.StartDate = request.StartDate;
        entity.EndDate = request.EndDate;
        entity.StoreScope = request.StoreScope;
        entity.Priority = request.Priority;
        entity.IsStackable = request.IsStackable;
        await db.SaveChangesAsync(ct);
        return new PromotionDto(entity.Id, entity.Name, entity.Description, entity.Type, entity.Status, entity.StartDate, entity.EndDate, entity.StoreScope, entity.Priority, entity.IsStackable);
    }

    public async Task ActivateAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Promotion>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Promotion {id} not found");
        entity.Status = PromotionStatus.Active;
        await db.SaveChangesAsync(ct);
    }

    public async Task CancelAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Promotion>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Promotion {id} not found");
        entity.Status = PromotionStatus.Cancelled;
        await db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Promotion>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Promotion {id} not found");
        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<PromotionRuleDto> AddRuleAsync(Guid promotionId, CreatePromotionRuleRequest request, CancellationToken ct = default)
    {
        _ = await db.Set<Promotion>().FindAsync([promotionId], ct)
            ?? throw new KeyNotFoundException($"Promotion {promotionId} not found");

        var rule = new PromotionRule
        {
            PromotionId = promotionId,
            ProductId = request.ProductId,
            CategoryId = request.CategoryId,
            DiscountPercent = request.DiscountPercent,
            DiscountAmount = request.DiscountAmount,
            BuyQuantity = request.BuyQuantity,
            GetQuantity = request.GetQuantity,
            MinPurchaseAmount = request.MinPurchaseAmount
        };
        db.Set<PromotionRule>().Add(rule);
        await db.SaveChangesAsync(ct);
        return new PromotionRuleDto(rule.Id, rule.PromotionId, rule.ProductId, rule.CategoryId, rule.DiscountPercent, rule.DiscountAmount, rule.BuyQuantity, rule.GetQuantity, rule.MinPurchaseAmount);
    }

    public async Task RemoveRuleAsync(Guid promotionId, Guid ruleId, CancellationToken ct = default)
    {
        var rule = await db.Set<PromotionRule>().FirstOrDefaultAsync(x => x.Id == ruleId && x.PromotionId == promotionId, ct)
            ?? throw new KeyNotFoundException($"PromotionRule {ruleId} not found");
        db.Set<PromotionRule>().Remove(rule);
        await db.SaveChangesAsync(ct);
    }
}
