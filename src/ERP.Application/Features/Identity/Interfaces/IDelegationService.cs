using ERP.Application.Common;
using ERP.Application.Features.Identity.DTOs;

namespace ERP.Application.Features.Identity.Interfaces;

public interface IDelegationService
{
    Task<PagedResult<DelegationListResponse>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<DelegationResponse?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<DelegationResponse>> GetMyDelegationsAsync(Guid userId, CancellationToken ct = default);
    Task<List<DelegationResponse>> GetMyGivenAsync(Guid userId, CancellationToken ct = default);
    Task<DelegationResponse> CreateAsync(CreateDelegationRequest request, Guid currentUserId, CancellationToken ct = default);
    Task RevokeAsync(Guid id, Guid currentUserId, CancellationToken ct = default);
    Task<List<Guid>> GetEffectiveRolesAsync(Guid userId, CancellationToken ct = default);
}
