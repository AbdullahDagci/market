namespace ERP.Application.Features.Catalog.DTOs;

public record VariantAttributeDto(Guid Id, string Name, int SortOrder, bool IsActive, List<VariantAttributeValueDto> Values);
public record VariantAttributeValueDto(Guid Id, string Value, int SortOrder);
public record CreateVariantAttributeRequest(string Name, int SortOrder = 0, bool IsActive = true);
public record CreateVariantAttributeValueRequest(string Value, int SortOrder = 0);
