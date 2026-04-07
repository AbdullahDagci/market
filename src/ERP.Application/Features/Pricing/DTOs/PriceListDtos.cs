namespace ERP.Application.Features.Pricing.DTOs;

public record PriceListDto(Guid Id, string Name, string? Description, bool IsDefault, bool IsActive);
public record PriceListDetailDto(Guid Id, string Name, string? Description, bool IsDefault, bool IsActive, List<PriceListItemDto> Items);
public record CreatePriceListRequest(string Name, string? Description, bool IsDefault = false, bool IsActive = true);
public record UpdatePriceListRequest(string Name, string? Description, bool IsDefault, bool IsActive);

public record PriceListItemDto(Guid Id, Guid PriceListId, Guid ProductId, decimal UnitPrice, decimal? MinPrice, DateTime EffectiveFrom, DateTime? EffectiveTo);
public record CreatePriceListItemRequest(Guid ProductId, decimal UnitPrice, decimal? MinPrice, DateTime EffectiveFrom, DateTime? EffectiveTo);
public record UpdatePriceListItemRequest(decimal UnitPrice, decimal? MinPrice, DateTime EffectiveFrom, DateTime? EffectiveTo);
