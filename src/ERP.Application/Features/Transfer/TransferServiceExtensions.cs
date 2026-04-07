using ERP.Application.Features.Transfer.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Transfer;

public static class TransferServiceExtensions
{
    public static IServiceCollection AddTransferServices(this IServiceCollection services)
    {
        services.AddScoped<IStoreRequisitionService, StoreRequisitionService>();
        services.AddScoped<ITransferOrderService, TransferOrderService>();
        services.AddScoped<ITransferShipmentService, TransferShipmentService>();
        services.AddScoped<IWaybillService, WaybillService>();
        services.AddScoped<ITransferReceiptService, TransferReceiptService>();
        services.AddScoped<IDiscrepancyService, DiscrepancyService>();
        services.AddScoped<ITransferDashboardService, TransferDashboardService>();
        services.AddScoped<IRequisitionTemplateService, RequisitionTemplateService>();
        services.AddScoped<IDeliveryScheduleService, DeliveryScheduleService>();
        services.AddScoped<ITransferSuggestionService, TransferSuggestionService>();

        return services;
    }
}
