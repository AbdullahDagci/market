using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;

namespace ERP.Application.Features.Pricing.Interfaces;

public interface ICouponService
{
    Task<PagedResult<CouponListResponse>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<CouponResponse?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<CouponResponse> CreateAsync(CreateCouponRequest request, CancellationToken ct = default);
    Task<CouponResponse> UpdateAsync(Guid id, UpdateCouponRequest request, CancellationToken ct = default);
    Task DeactivateAsync(Guid id, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<ValidateCouponResponse> ValidateCouponAsync(ValidateCouponRequest request, CancellationToken ct = default);
    Task ApplyCouponAsync(ApplyCouponRequest request, CancellationToken ct = default);
}
