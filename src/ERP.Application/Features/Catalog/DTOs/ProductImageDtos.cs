namespace ERP.Application.Features.Catalog.DTOs;

public record ProductImageDto(Guid Id, Guid? ProductVariantId, string ImageUrl, string? ThumbnailUrl, int SortOrder, bool IsDefault);
public record CreateProductImageRequest(string ImageUrl, string? ThumbnailUrl, Guid? ProductVariantId = null, int SortOrder = 0, bool IsDefault = false);
