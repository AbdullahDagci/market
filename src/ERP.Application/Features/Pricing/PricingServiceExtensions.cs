using ERP.Application.Features.Pricing.Interfaces;
using ERP.Application.Features.Pricing.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Pricing;

public static class PricingServiceExtensions
{
    public static IServiceCollection AddPricingServices(this IServiceCollection services)
    {
        services.AddScoped<IPriceListService, PriceListService>();
        services.AddScoped<IStorePriceOverrideService, StorePriceOverrideService>();
        services.AddScoped<IPromotionService, PromotionService>();
        services.AddScoped<IPriceHistoryService, PriceHistoryService>();
        services.AddScoped<ICouponService, CouponService>();
        services.AddScoped<IPriceLabelService, PriceLabelService>();
        return services;
    }
}
