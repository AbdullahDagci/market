namespace ERP.Application.Features.Identity.DTOs;

public record DelegationResponse(
    Guid Id,
    Guid DelegatorUserId,
    string DelegatorName,
    Guid DelegateUserId,
    string DelegateName,
    DateTime StartDate,
    DateTime EndDate,
    string Reason,
    string Status,
    List<DelegationRoleResponse> Roles,
    DateTime CreatedAt);

public record DelegationRoleResponse(
    Guid RoleId,
    string RoleName);

public record DelegationListResponse(
    Guid Id,
    string DelegatorName,
    string DelegateName,
    DateTime StartDate,
    DateTime EndDate,
    string Status,
    int RoleCount);

public record CreateDelegationRequest(
    Guid DelegateUserId,
    List<Guid> RoleIds,
    DateTime StartDate,
    DateTime EndDate,
    string Reason);
