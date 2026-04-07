using ERP.Domain.Catalog.Enums;

namespace ERP.Application.Features.Catalog.DTOs;

public record ProductListDto(
    Guid Id, string Code, string Name, string ProductType,
    string? PrimaryBarcode,
    string CategoryName, string? BrandName, string UnitSymbol,
    bool IsActive, string? ImageUrl);

public record ProductDetailDto(
    Guid Id, string Code, string Name, string? Description,
    string ProductType, Guid CategoryId, string CategoryName,
    Guid? BrandId, string? BrandName, Guid PrimaryUnitId, string UnitName, string UnitSymbol,
    Guid? TaxProfileId, string? TaxProfileName, decimal? TaxRate,
    bool IsActive, string? ImageUrl, int SortOrder,
    StockPolicyDto? StockPolicy,
    List<ProductBarcodeDto> Barcodes,
    List<ProductVariantDto> Variants,
    List<BundleLineDto> BundleLines,
    List<ProductSupplierDto> Suppliers,
    List<ProductTagDto> Tags,
    List<ProductImageDto> Images);

public record CreateProductRequest(
    string Name, string? Description, ProductType ProductType,
    Guid CategoryId, Guid? BrandId, Guid PrimaryUnitId, Guid? TaxProfileId,
    bool IsActive = true, string? ImageUrl = null, int SortOrder = 0);

public record UpdateProductRequest(
    string Name, string? Description,
    Guid CategoryId, Guid? BrandId, Guid PrimaryUnitId, Guid? TaxProfileId,
    bool IsActive = true, string? ImageUrl = null, int SortOrder = 0);

public record ProductSearchRequest(string? Query);

public record ProductLookupDto(Guid Id, string Code, string Name, string? Barcode, string ProductType);

public record ProductByBarcodeDto(
    Guid ProductId, Guid? VariantId, string Code, string Name,
    string ProductType, string UnitSymbol, bool IsDecimalUnit,
    decimal? ParsedWeight);
