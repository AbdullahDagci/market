using ERP.Application.Features.SystemAudit.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.SystemAudit;

public static class SystemAuditServiceExtensions
{
    public static IServiceCollection AddSystemAuditServices(this IServiceCollection services)
    {
        services.AddScoped<IAuditLogService, AuditLogService>();
        services.AddScoped<ISystemSettingService, SystemSettingService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IBackgroundJobService, BackgroundJobService>();
        return services;
    }
}
