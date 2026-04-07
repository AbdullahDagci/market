using ERP.Application.Features.Identity.Interfaces;
using ERP.Application.Features.Identity.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Identity;

public static class IdentityServiceExtensions
{
    public static IServiceCollection AddIdentityServices(this IServiceCollection services)
    {
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IRoleService, RoleService>();
        services.AddScoped<IPermissionService, PermissionService>();
        services.AddScoped<IDelegationService, DelegationService>();

        return services;
    }
}
