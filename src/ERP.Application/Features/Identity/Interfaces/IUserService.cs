using ERP.Application.Common;
using ERP.Application.Features.Identity.DTOs;

namespace ERP.Application.Features.Identity.Interfaces;

public interface IUserService
{
    Task<PagedResult<UserDto>> GetPagedAsync(PagedRequest request);
    Task<UserDto> GetByIdAsync(Guid id);
    Task<UserDto> CreateAsync(CreateUserRequest request);
    Task<UserDto> UpdateAsync(Guid id, UpdateUserRequest request);
    Task DeleteAsync(Guid id);
    Task ActivateAsync(Guid id);
    Task DeactivateAsync(Guid id);
    Task UpdateScopesAsync(Guid id, UpdateScopesRequest request);
}
