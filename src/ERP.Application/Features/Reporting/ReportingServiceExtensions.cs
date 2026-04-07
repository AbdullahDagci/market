using ERP.Application.Features.Reporting.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Reporting;

public static class ReportingServiceExtensions
{
    public static IServiceCollection AddReportingServices(this IServiceCollection services)
    {
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<ISalesReportService, SalesReportService>();
        services.AddScoped<IInventoryReportService, InventoryReportService>();
        services.AddScoped<IProcurementReportService, ProcurementReportService>();
        services.AddScoped<ITransferReportService, TransferReportService>();
        return services;
    }
}
