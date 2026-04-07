namespace ERP.Application.Features.Pricing.DTOs;

public record StorePriceOverrideDto(Guid Id, Guid StoreId, Guid ProductId, decimal OverridePrice, decimal? MinPrice, DateTime EffectiveFrom, DateTime? EffectiveTo, bool IsActive);
public record CreateStorePriceOverrideRequest(Guid StoreId, Guid ProductId, decimal OverridePrice, decimal? MinPrice, DateTime EffectiveFrom, DateTime? EffectiveTo);
public record UpdateStorePriceOverrideRequest(decimal OverridePrice, decimal? MinPrice, DateTime EffectiveFrom, DateTime? EffectiveTo, bool IsActive);
