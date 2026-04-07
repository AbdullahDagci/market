namespace ERP.Application.Features.Catalog.DTOs;

public record CategoryDto(Guid Id, string Name, Guid? ParentCategoryId, string? ParentCategoryName, int SortOrder, bool IsActive, List<CategoryDto>? Children);
public record CategoryLookupDto(Guid Id, string Name, string? ParentName);
public record CreateCategoryRequest(string Name, Guid? ParentCategoryId, int SortOrder = 0, bool IsActive = true);
public record UpdateCategoryRequest(string Name, Guid? ParentCategoryId, int SortOrder = 0, bool IsActive = true);
