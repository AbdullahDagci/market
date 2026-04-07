using ERP.Application.Features.Integration.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Integration;

public static class IntegrationServiceExtensions
{
    public static IServiceCollection AddIntegrationServices(this IServiceCollection services)
    {
        services.AddScoped<IOutboxService, OutboxService>();
        services.AddScoped<IWebhookService, WebhookService>();
        services.AddScoped<IIntegrationLogService, IntegrationLogService>();
        return services;
    }
}
