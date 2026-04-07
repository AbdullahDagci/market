using ERP.Application.Common;
using ERP.Application.Features.Sales.Services;
using ERP.Domain.Common;
using ERP.Infrastructure.BackgroundJobs;
using ERP.Infrastructure.Fiscal;
using ERP.Infrastructure.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StackExchange.Redis;

namespace ERP.Infrastructure.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        // Redis
        var redisConnection = configuration.GetConnectionString("Redis") ?? "localhost:6379";
        services.AddSingleton<IConnectionMultiplexer>(_ =>
            ConnectionMultiplexer.Connect(redisConnection));
        services.AddScoped<ICacheService, CacheService>();
        services.AddScoped<IDistributedLockService, DistributedLockService>();

        // CurrentUser
        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUserService, CurrentUserService>();

        // ÖKC Driver Factory
        services.AddSingleton<IOkcDriverFactory, OkcDriverFactory>();

        // Background Jobs
        services.AddHostedService<ExpiryCheckJob>();
        services.AddHostedService<StockAlertJob>();
        services.AddHostedService<ReservationExpiryJob>();
        services.AddHostedService<PromotionExpiryJob>();
        services.AddHostedService<CardExpiryJob>();
        services.AddHostedService<ContractExpiryJob>();
        services.AddHostedService<DailySnapshotJob>();

        return services;
    }
}
