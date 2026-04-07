namespace ERP.Application.Features.Catalog.DTOs;

public record ProductTagDto(Guid Id, string Name, string? Color);
public record ProductTagLookupDto(Guid Id, string Name, string? Color);
public record CreateProductTagRequest(string Name, string? Color, bool IsActive = true);
public record UpdateProductTagRequest(string Name, string? Color, bool IsActive = true);
public record AssignProductTagsRequest(List<Guid> TagIds);
