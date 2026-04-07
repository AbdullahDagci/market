using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Domain.Features.Pricing.Enums;

namespace ERP.Application.Features.Pricing.Services;

public interface IPromotionService
{
    Task<PagedResult<PromotionDto>> GetPagedAsync(PagedRequest request, PromotionStatus? status = null, CancellationToken ct = default);
    Task<PromotionDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PromotionDto> CreateAsync(CreatePromotionRequest request, CancellationToken ct = default);
    Task<PromotionDto> UpdateAsync(Guid id, UpdatePromotionRequest request, CancellationToken ct = default);
    Task ActivateAsync(Guid id, CancellationToken ct = default);
    Task CancelAsync(Guid id, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<PromotionRuleDto> AddRuleAsync(Guid promotionId, CreatePromotionRuleRequest request, CancellationToken ct = default);
    Task RemoveRuleAsync(Guid promotionId, Guid ruleId, CancellationToken ct = default);
}
