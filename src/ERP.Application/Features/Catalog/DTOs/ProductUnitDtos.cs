namespace ERP.Application.Features.Catalog.DTOs;

public record ProductUnitDto(Guid Id, string Name, string Symbol, bool IsDecimal, bool IsActive);
public record ProductUnitLookupDto(Guid Id, string Name, string Symbol, bool IsDecimal);
public record CreateProductUnitRequest(string Name, string Symbol, bool IsDecimal = false, bool IsActive = true);
public record UpdateProductUnitRequest(string Name, string Symbol, bool IsDecimal = false, bool IsActive = true);
