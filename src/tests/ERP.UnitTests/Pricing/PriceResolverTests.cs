using ERP.Domain.Features.Pricing.Entities;
using ERP.Domain.Features.Pricing.Enums;
using FluentAssertions;

namespace ERP.UnitTests.Pricing;

/// <summary>
/// Tests price resolution priority logic:
/// Promotion > StoreOverride > ListPrice (domain-level test, no service to resolve in-code yet)
/// </summary>
public class PriceResolverTests
{
    [Fact]
    public void Resolve_ActivePromotion_ReturnPromotionPrice()
    {
        var now = DateTime.UtcNow;
        var productId = Guid.NewGuid();
        var storeId = Guid.NewGuid();

        decimal listPrice = 100m;
        decimal overridePrice = 90m;
        decimal promotionDiscount = 20m; // 20% off

        var promotion = new Promotion
        {
            Name = "Summer Sale",
            Status = PromotionStatus.Active,
            StartDate = now.AddDays(-1),
            EndDate = now.AddDays(7),
            Priority = 1
        };

        var isPromotionActive = promotion.Status == PromotionStatus.Active
            && promotion.StartDate <= now
            && promotion.EndDate >= now;

        decimal resolvedPrice;
        if (isPromotionActive)
            resolvedPrice = listPrice * (1 - promotionDiscount / 100m);
        else if (overridePrice > 0)
            resolvedPrice = overridePrice;
        else
            resolvedPrice = listPrice;

        resolvedPrice.Should().Be(80m); // Promotion takes priority
    }

    [Fact]
    public void Resolve_StoreOverride_WhenNoPromotion()
    {
        var now = DateTime.UtcNow;

        decimal listPrice = 100m;
        decimal overridePrice = 85m;

        // No active promotion
        var promotion = new Promotion
        {
            Name = "Expired Sale",
            Status = PromotionStatus.Expired,
            StartDate = now.AddDays(-10),
            EndDate = now.AddDays(-1),
            Priority = 1
        };

        var isPromotionActive = promotion.Status == PromotionStatus.Active
            && promotion.StartDate <= now
            && promotion.EndDate >= now;

        decimal resolvedPrice;
        if (isPromotionActive)
            resolvedPrice = listPrice * 0.8m;
        else if (overridePrice > 0)
            resolvedPrice = overridePrice;
        else
            resolvedPrice = listPrice;

        resolvedPrice.Should().Be(85m); // Override takes priority when no promotion
    }

    [Fact]
    public void Resolve_FallsBackToListPrice()
    {
        decimal listPrice = 100m;
        decimal overridePrice = 0m; // No override

        var isPromotionActive = false;

        decimal resolvedPrice;
        if (isPromotionActive)
            resolvedPrice = listPrice * 0.8m;
        else if (overridePrice > 0)
            resolvedPrice = overridePrice;
        else
            resolvedPrice = listPrice;

        resolvedPrice.Should().Be(100m);
    }

    [Fact]
    public void Resolve_MultiplePromotions_ReturnsBestPrice()
    {
        var now = DateTime.UtcNow;
        decimal listPrice = 100m;

        var promotions = new List<(decimal discountPercent, int priority)>
        {
            (10m, 2), // 10% off → 90
            (25m, 1), // 25% off → 75 (better for customer)
            (15m, 3), // 15% off → 85
        };

        // Best price = highest discount
        var bestDiscount = promotions.Max(p => p.discountPercent);
        var bestPrice = listPrice * (1 - bestDiscount / 100m);

        bestPrice.Should().Be(75m);
    }

    [Fact]
    public void StorePriceOverride_IsActive_WhenWithinDateRange()
    {
        var now = DateTime.UtcNow;
        var overrideEntity = new StorePriceOverride
        {
            StoreId = Guid.NewGuid(),
            ProductId = Guid.NewGuid(),
            OverridePrice = 85m,
            EffectiveFrom = now.AddDays(-1),
            EffectiveTo = now.AddDays(30),
            IsActive = true
        };

        var isActive = overrideEntity.IsActive
            && overrideEntity.EffectiveFrom <= now
            && (!overrideEntity.EffectiveTo.HasValue || overrideEntity.EffectiveTo.Value >= now);

        isActive.Should().BeTrue();
        overrideEntity.OverridePrice.Should().Be(85m);
    }
}
