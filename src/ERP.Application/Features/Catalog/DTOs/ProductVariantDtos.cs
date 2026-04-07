namespace ERP.Application.Features.Catalog.DTOs;

public record ProductVariantDto(Guid Id, string SKU, string Name, bool IsActive, List<VariantValueDto> Values, List<ProductBarcodeDto> Barcodes);
public record VariantValueDto(Guid AttributeId, string AttributeName, Guid AttributeValueId, string Value);
public record CreateVariantRequest(string SKU, string Name, bool IsActive = true, List<CreateVariantValueRequest>? Values = null);
public record CreateVariantValueRequest(Guid AttributeId, Guid AttributeValueId);
public record UpdateVariantRequest(string Name, bool IsActive = true);
public record CreateVariantBarcodeRequest(string Barcode, Guid? UnitId, bool IsDefault = false);
