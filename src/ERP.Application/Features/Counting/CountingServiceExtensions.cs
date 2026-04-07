using ERP.Application.Features.Counting.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Counting;

public static class CountingServiceExtensions
{
    public static IServiceCollection AddCountingServices(this IServiceCollection services)
    {
        services.AddScoped<IStockCountService, StockCountService>();
        return services;
    }
}
