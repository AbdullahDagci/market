namespace ERP.Application.Features.Catalog.DTOs;

public record BrandDto(Guid Id, string Name, bool IsActive);
public record BrandLookupDto(Guid Id, string Name);
public record CreateBrandRequest(string Name, bool IsActive = true);
public record UpdateBrandRequest(string Name, bool IsActive = true);
