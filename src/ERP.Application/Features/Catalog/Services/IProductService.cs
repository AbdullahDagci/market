using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface IProductService
{
    // Product CRUD
    Task<PagedResult<ProductListDto>> GetPagedAsync(PagedRequest request, Guid? categoryId = null, Guid? brandId = null, string? productType = null, Guid? tagId = null, CancellationToken ct = default);
    Task<ProductDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<ProductDetailDto> CreateAsync(CreateProductRequest request, CancellationToken ct = default);
    Task<ProductDetailDto> UpdateAsync(Guid id, UpdateProductRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<List<ProductLookupDto>> SearchLookupAsync(string? search, CancellationToken ct = default);
    Task<ProductByBarcodeDto?> GetByBarcodeAsync(string barcode, CancellationToken ct = default);

    // Stock Policy
    Task<StockPolicyDto?> GetStockPolicyAsync(Guid productId, CancellationToken ct = default);
    Task<StockPolicyDto> UpdateStockPolicyAsync(Guid productId, UpdateStockPolicyRequest request, CancellationToken ct = default);

    // Barcodes
    Task<ProductBarcodeDto> AddBarcodeAsync(Guid productId, CreateBarcodeRequest request, CancellationToken ct = default);
    Task RemoveBarcodeAsync(Guid productId, Guid barcodeId, CancellationToken ct = default);
    Task SetDefaultBarcodeAsync(Guid productId, Guid barcodeId, CancellationToken ct = default);

    // Unit Conversions
    Task<UnitConversionDto> AddUnitConversionAsync(Guid productId, CreateUnitConversionRequest request, CancellationToken ct = default);
    Task RemoveUnitConversionAsync(Guid productId, Guid conversionId, CancellationToken ct = default);

    // Variants
    Task<List<ProductVariantDto>> GetVariantsAsync(Guid productId, CancellationToken ct = default);
    Task<ProductVariantDto> CreateVariantAsync(Guid productId, CreateVariantRequest request, CancellationToken ct = default);
    Task<ProductVariantDto> UpdateVariantAsync(Guid productId, Guid variantId, UpdateVariantRequest request, CancellationToken ct = default);
    Task DeleteVariantAsync(Guid productId, Guid variantId, CancellationToken ct = default);
    Task<ProductBarcodeDto> AddVariantBarcodeAsync(Guid productId, Guid variantId, CreateVariantBarcodeRequest request, CancellationToken ct = default);

    // Bundle
    Task<List<BundleLineDto>> GetBundleLinesAsync(Guid productId, CancellationToken ct = default);
    Task<BundleLineDto> AddBundleLineAsync(Guid productId, CreateBundleLineRequest request, CancellationToken ct = default);
    Task<BundleLineDto> UpdateBundleLineAsync(Guid productId, Guid lineId, UpdateBundleLineRequest request, CancellationToken ct = default);
    Task RemoveBundleLineAsync(Guid productId, Guid lineId, CancellationToken ct = default);

    // Suppliers
    Task<List<ProductSupplierDto>> GetSuppliersAsync(Guid productId, CancellationToken ct = default);
    Task<ProductSupplierDto> AddSupplierAsync(Guid productId, CreateProductSupplierRequest request, CancellationToken ct = default);
    Task<ProductSupplierDto> UpdateSupplierAsync(Guid productId, Guid supplierId, UpdateProductSupplierRequest request, CancellationToken ct = default);
    Task RemoveSupplierAsync(Guid productId, Guid supplierId, CancellationToken ct = default);

    // Tags
    Task AssignTagsAsync(Guid productId, List<Guid> tagIds, CancellationToken ct = default);

    // Images
    Task<ProductImageDto> AddImageAsync(Guid productId, CreateProductImageRequest request, CancellationToken ct = default);
    Task RemoveImageAsync(Guid productId, Guid imageId, CancellationToken ct = default);
    Task SetDefaultImageAsync(Guid productId, Guid imageId, CancellationToken ct = default);
}
