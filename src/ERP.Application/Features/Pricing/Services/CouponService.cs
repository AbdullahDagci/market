using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Application.Features.Pricing.Interfaces;
using ERP.Domain.Features.Pricing.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Pricing.Services;

public class CouponService(DbContext db) : ICouponService
{
    public async Task<PagedResult<CouponListResponse>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<Coupon>().Where(x => !x.IsDeleted).AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.Code.Contains(request.Search) || x.Name.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new CouponListResponse(
                x.Id, x.Code, x.Name, x.CouponType.ToString(), x.DiscountValue,
                x.UsageType.ToString(), x.CurrentUsageCount, x.MaxUsageCount,
                x.StartDate, x.EndDate, x.IsActive))
            .ToListAsync(ct);

        return new PagedResult<CouponListResponse> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<CouponResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<Coupon>()
            .Where(x => x.Id == id && !x.IsDeleted)
            .Select(x => new CouponResponse(
                x.Id, x.Code, x.Name, x.Description, x.CouponType.ToString(), x.DiscountValue,
                x.MaxDiscountAmount, x.MinCartTotal, x.UsageType.ToString(),
                x.MaxUsageCount, x.MaxUsagePerCustomer, x.CurrentUsageCount,
                x.StartDate, x.EndDate, x.IsActive, x.CreatedAt))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<CouponResponse> CreateAsync(CreateCouponRequest request, CancellationToken ct = default)
    {
        var existing = await db.Set<Coupon>().AnyAsync(x => x.Code == request.Code && !x.IsDeleted, ct);
        if (existing)
            throw new InvalidOperationException($"Coupon with code '{request.Code}' already exists.");

        var entity = new Coupon
        {
            Code = request.Code,
            Name = request.Name,
            Description = request.Description,
            CouponType = request.CouponType,
            DiscountValue = request.DiscountValue,
            MaxDiscountAmount = request.MaxDiscountAmount,
            MinCartTotal = request.MinCartTotal,
            ApplicableProductIds = request.ApplicableProductIds,
            ApplicableCategoryIds = request.ApplicableCategoryIds,
            ApplicableStoreIds = request.ApplicableStoreIds,
            UsageType = request.UsageType,
            MaxUsageCount = request.MaxUsageCount,
            MaxUsagePerCustomer = request.MaxUsagePerCustomer,
            StartDate = request.StartDate,
            EndDate = request.EndDate
        };
        db.Set<Coupon>().Add(entity);
        await db.SaveChangesAsync(ct);

        return new CouponResponse(
            entity.Id, entity.Code, entity.Name, entity.Description, entity.CouponType.ToString(),
            entity.DiscountValue, entity.MaxDiscountAmount, entity.MinCartTotal,
            entity.UsageType.ToString(), entity.MaxUsageCount, entity.MaxUsagePerCustomer,
            entity.CurrentUsageCount, entity.StartDate, entity.EndDate, entity.IsActive, entity.CreatedAt);
    }

    public async Task<CouponResponse> UpdateAsync(Guid id, UpdateCouponRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Coupon>().FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Coupon {id} not found");

        entity.Name = request.Name;
        entity.Description = request.Description;
        entity.DiscountValue = request.DiscountValue;
        entity.MaxDiscountAmount = request.MaxDiscountAmount;
        entity.MinCartTotal = request.MinCartTotal;
        entity.MaxUsageCount = request.MaxUsageCount;
        entity.MaxUsagePerCustomer = request.MaxUsagePerCustomer;
        entity.StartDate = request.StartDate;
        entity.EndDate = request.EndDate;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);

        return new CouponResponse(
            entity.Id, entity.Code, entity.Name, entity.Description, entity.CouponType.ToString(),
            entity.DiscountValue, entity.MaxDiscountAmount, entity.MinCartTotal,
            entity.UsageType.ToString(), entity.MaxUsageCount, entity.MaxUsagePerCustomer,
            entity.CurrentUsageCount, entity.StartDate, entity.EndDate, entity.IsActive, entity.CreatedAt);
    }

    public async Task DeactivateAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Coupon>().FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Coupon {id} not found");
        entity.IsActive = false;
        await db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Coupon>().FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Coupon {id} not found");
        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<ValidateCouponResponse> ValidateCouponAsync(ValidateCouponRequest request, CancellationToken ct = default)
    {
        var coupon = await db.Set<Coupon>()
            .FirstOrDefaultAsync(x => x.Code == request.CouponCode && !x.IsDeleted, ct);

        if (coupon is null)
            return new ValidateCouponResponse(false, 0, "Coupon not found.");

        if (!coupon.IsActive)
            return new ValidateCouponResponse(false, 0, "Coupon is not active.");

        var now = DateTime.UtcNow;
        if (now < coupon.StartDate || now > coupon.EndDate)
            return new ValidateCouponResponse(false, 0, "Coupon is expired or not yet valid.");

        if (coupon.UsageType == CouponUsageType.SingleUse && coupon.CurrentUsageCount >= 1)
            return new ValidateCouponResponse(false, 0, "Coupon has already been used.");

        if (coupon.MaxUsageCount.HasValue && coupon.CurrentUsageCount >= coupon.MaxUsageCount.Value)
            return new ValidateCouponResponse(false, 0, "Coupon usage limit reached.");

        if (coupon.UsageType == CouponUsageType.PerCustomer && request.CustomerId.HasValue && coupon.MaxUsagePerCustomer.HasValue)
        {
            var customerUsages = await db.Set<CouponUsage>()
                .CountAsync(x => x.CouponId == coupon.Id && x.CustomerId == request.CustomerId.Value, ct);
            if (customerUsages >= coupon.MaxUsagePerCustomer.Value)
                return new ValidateCouponResponse(false, 0, "Customer usage limit reached for this coupon.");
        }

        if (coupon.MinCartTotal.HasValue && request.CartTotal < coupon.MinCartTotal.Value)
            return new ValidateCouponResponse(false, 0, $"Minimum cart total of {coupon.MinCartTotal.Value} not met.");

        if (coupon.ApplicableStoreIds is { Count: > 0 } && !coupon.ApplicableStoreIds.Contains(request.StoreId))
            return new ValidateCouponResponse(false, 0, "Coupon is not valid for this store.");

        if (coupon.ApplicableProductIds is { Count: > 0 } && request.ProductIds is { Count: > 0 })
        {
            if (!request.ProductIds.Any(p => coupon.ApplicableProductIds.Contains(p)))
                return new ValidateCouponResponse(false, 0, "Coupon is not valid for any products in the cart.");
        }

        var discountAmount = coupon.CouponType switch
        {
            CouponType.PercentageDiscount => request.CartTotal * coupon.DiscountValue / 100m,
            CouponType.FixedAmountDiscount => coupon.DiscountValue,
            CouponType.FreeProduct => 0m,
            _ => 0m
        };

        if (coupon.MaxDiscountAmount.HasValue && discountAmount > coupon.MaxDiscountAmount.Value)
            discountAmount = coupon.MaxDiscountAmount.Value;

        return new ValidateCouponResponse(true, discountAmount, null);
    }

    public async Task ApplyCouponAsync(ApplyCouponRequest request, CancellationToken ct = default)
    {
        var coupon = await db.Set<Coupon>()
            .FirstOrDefaultAsync(x => x.Code == request.CouponCode && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Coupon with code '{request.CouponCode}' not found");

        var usage = new CouponUsage
        {
            CouponId = coupon.Id,
            SaleId = request.SaleId,
            StoreId = Guid.Empty, // Will be set from sale context
            DiscountApplied = 0, // Will be calculated from sale context
            UsedAt = DateTime.UtcNow
        };
        db.Set<CouponUsage>().Add(usage);
        coupon.CurrentUsageCount++;
        await db.SaveChangesAsync(ct);
    }
}
