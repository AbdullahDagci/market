using ERP.Application.Features.Waste.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Waste;

public static class WasteServiceExtensions
{
    public static IServiceCollection AddWasteServices(this IServiceCollection services)
    {
        services.AddScoped<IWasteService, WasteService>();
        return services;
    }
}
