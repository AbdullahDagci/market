using ERP.Domain.Features.Pricing.Enums;

namespace ERP.Application.Features.Pricing.DTOs;

public record PromotionDto(Guid Id, string Name, string? Description, PromotionType Type, PromotionStatus Status, DateTime StartDate, DateTime EndDate, string? StoreScope, int Priority, bool IsStackable);
public record PromotionDetailDto(Guid Id, string Name, string? Description, PromotionType Type, PromotionStatus Status, DateTime StartDate, DateTime EndDate, string? StoreScope, int Priority, bool IsStackable, List<PromotionRuleDto> Rules);
public record CreatePromotionRequest(string Name, string? Description, PromotionType Type, DateTime StartDate, DateTime EndDate, string? StoreScope, int Priority = 0, bool IsStackable = false);
public record UpdatePromotionRequest(string Name, string? Description, PromotionType Type, DateTime StartDate, DateTime EndDate, string? StoreScope, int Priority, bool IsStackable);

public record PromotionRuleDto(Guid Id, Guid PromotionId, Guid? ProductId, Guid? CategoryId, decimal? DiscountPercent, decimal? DiscountAmount, int? BuyQuantity, int? GetQuantity, decimal? MinPurchaseAmount);
public record CreatePromotionRuleRequest(Guid? ProductId, Guid? CategoryId, decimal? DiscountPercent, decimal? DiscountAmount, int? BuyQuantity, int? GetQuantity, decimal? MinPurchaseAmount);
