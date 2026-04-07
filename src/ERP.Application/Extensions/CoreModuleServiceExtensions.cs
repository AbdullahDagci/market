using ERP.Application.Features.Customers.Services;
using ERP.Application.Features.Stores.Services;
using ERP.Application.Features.Suppliers.Interfaces;
using ERP.Application.Features.Suppliers.Services;
using ERP.Application.Features.Warehouses.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Extensions;

public static class CoreModuleServiceExtensions
{
    public static IServiceCollection AddCoreModuleServices(this IServiceCollection services)
    {
        // Customer
        services.AddScoped<ICustomerService, CustomerService>();
        services.AddScoped<ICardCategoryService, CardCategoryService>();
        services.AddScoped<ICardService, CardService>();

        // Supplier
        services.AddScoped<ISupplierService, SupplierService>();
        services.AddScoped<ISupplierPerformanceService, SupplierPerformanceService>();

        // Warehouse
        services.AddScoped<IWarehouseService, WarehouseService>();

        // Store
        services.AddScoped<IStoreService, StoreService>();
        services.AddScoped<IOkcDeviceService, OkcDeviceService>();

        return services;
    }
}
