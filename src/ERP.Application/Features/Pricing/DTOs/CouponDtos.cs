using ERP.Domain.Features.Pricing.Entities;

namespace ERP.Application.Features.Pricing.DTOs;

public record CouponResponse(Guid Id, string Code, string Name, string? Description, string CouponType, decimal DiscountValue, decimal? MaxDiscountAmount, decimal? MinCartTotal, string UsageType, int? MaxUsageCount, int? MaxUsagePerCustomer, int CurrentUsageCount, DateTime StartDate, DateTime EndDate, bool IsActive, DateTime CreatedAt);
public record CouponListResponse(Guid Id, string Code, string Name, string CouponType, decimal DiscountValue, string UsageType, int CurrentUsageCount, int? MaxUsageCount, DateTime StartDate, DateTime EndDate, bool IsActive);
public record CreateCouponRequest(string Code, string Name, string? Description, CouponType CouponType, decimal DiscountValue, decimal? MaxDiscountAmount, decimal? MinCartTotal, List<Guid>? ApplicableProductIds, List<Guid>? ApplicableCategoryIds, List<Guid>? ApplicableStoreIds, CouponUsageType UsageType, int? MaxUsageCount, int? MaxUsagePerCustomer, DateTime StartDate, DateTime EndDate);
public record UpdateCouponRequest(string Name, string? Description, decimal DiscountValue, decimal? MaxDiscountAmount, decimal? MinCartTotal, int? MaxUsageCount, int? MaxUsagePerCustomer, DateTime StartDate, DateTime EndDate, bool IsActive);
public record ValidateCouponRequest(string CouponCode, Guid StoreId, decimal CartTotal, List<Guid>? ProductIds, Guid? CustomerId);
public record ValidateCouponResponse(bool Valid, decimal DiscountAmount, string? Reason);
public record ApplyCouponRequest(string CouponCode, Guid SaleId);
