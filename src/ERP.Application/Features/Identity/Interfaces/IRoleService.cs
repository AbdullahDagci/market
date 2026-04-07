using ERP.Application.Features.Identity.DTOs;

namespace ERP.Application.Features.Identity.Interfaces;

public interface IRoleService
{
    Task<List<RoleDto>> GetAllAsync();
    Task<RoleDto> GetByIdAsync(Guid id);
    Task<RoleDto> CreateAsync(CreateRoleRequest request);
    Task<RoleDto> UpdateAsync(Guid id, UpdateRoleRequest request);
    Task DeleteAsync(Guid id);
    Task AssignPermissionsAsync(Guid roleId, AssignPermissionsRequest request);
}
