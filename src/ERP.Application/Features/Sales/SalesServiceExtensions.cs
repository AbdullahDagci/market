using ERP.Application.Features.Sales.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Sales;

public static class SalesServiceExtensions
{
    public static IServiceCollection AddSalesServices(this IServiceCollection services)
    {
        services.AddScoped<ICashSessionService, CashSessionService>();
        services.AddScoped<ISaleService, SaleService>();
        services.AddScoped<ISaleReturnService, SaleReturnService>();
        services.AddScoped<IPosLookupService, PosLookupService>();
        services.AddScoped<IFiscalService, FiscalService>();

        return services;
    }
}
