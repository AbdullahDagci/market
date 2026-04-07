using ERP.Application.Features.Catalog.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ERP.Application.Features.Catalog;

public static class CatalogServiceExtensions
{
    public static IServiceCollection AddCatalogServices(this IServiceCollection services)
    {
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<IBrandService, BrandService>();
        services.AddScoped<IProductUnitService, ProductUnitService>();
        services.AddScoped<ITaxProfileService, TaxProfileService>();
        services.AddScoped<IProductService, ProductService>();
        services.AddScoped<IProductTagService, ProductTagService>();
        services.AddScoped<IVariantAttributeService, VariantAttributeService>();

        return services;
    }
}
