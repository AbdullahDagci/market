using ERP.Application.Features.Sales.DTOs;

namespace ERP.Application.Features.Sales.Services;

public interface IPosLookupService
{
    Task<ProductLookupResult?> LookupByBarcodeAsync(string barcode, Guid storeId, CancellationToken ct = default);
    Task<List<ProductLookupResult>> SearchAsync(string query, CancellationToken ct = default);
    Task<List<QuickProductDto>> GetQuickProductsAsync(Guid? categoryId, CancellationToken ct = default);
}
