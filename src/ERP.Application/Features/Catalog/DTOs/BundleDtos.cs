namespace ERP.Application.Features.Catalog.DTOs;

public record BundleLineDto(Guid Id, Guid ComponentProductId, string ComponentProductName, Guid? ComponentVariantId, string? ComponentVariantName, Guid UnitId, string UnitSymbol, decimal Quantity);
public record CreateBundleLineRequest(Guid ComponentProductId, Guid? ComponentVariantId, Guid UnitId, decimal Quantity);
public record UpdateBundleLineRequest(Guid UnitId, decimal Quantity);
