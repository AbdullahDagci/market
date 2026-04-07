using ERP.Application.Features.Inventory.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Inventory;

public static class InventoryServiceExtensions
{
    public static IServiceCollection AddInventoryServices(this IServiceCollection services)
    {
        services.AddScoped<IInventoryService, InventoryService>();
        services.AddScoped<IInventoryAlertService, InventoryAlertService>();
        services.AddScoped<ILotService, LotService>();
        services.AddScoped<IReorderService, ReorderService>();
        services.AddScoped<IInternalTransferService, InternalTransferService>();
        services.AddScoped<IConsignmentService, ConsignmentService>();
        services.AddScoped<IInventoryReservationService, InventoryReservationService>();
        services.AddScoped<ITransitService, TransitService>();

        return services;
    }
}
