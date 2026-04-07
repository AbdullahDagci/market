using ERP.Application.Features.Procurement.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Procurement;

public static class ProcurementServiceExtensions
{
    public static IServiceCollection AddProcurementServices(this IServiceCollection services)
    {
        services.AddScoped<IPurchaseRequestService, PurchaseRequestService>();
        services.AddScoped<IRfqService, RfqService>();
        services.AddScoped<IContractService, ContractService>();
        services.AddScoped<IPurchaseOrderService, PurchaseOrderService>();
        services.AddScoped<IGoodsReceiptService, GoodsReceiptService>();

        return services;
    }
}
