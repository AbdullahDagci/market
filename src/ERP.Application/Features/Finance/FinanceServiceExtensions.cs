using ERP.Application.Features.Finance.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Finance;

public static class FinanceServiceExtensions
{
    public static IServiceCollection AddFinanceServices(this IServiceCollection services)
    {
        services.AddScoped<ICurrentAccountService, CurrentAccountService>();
        services.AddScoped<IBankAccountService, BankAccountService>();
        services.AddScoped<ICashTransactionService, CashTransactionService>();
        return services;
    }
}
