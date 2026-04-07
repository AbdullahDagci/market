using ERP.Application.Features.Identity.DTOs;

namespace ERP.Application.Features.Identity.Interfaces;

public interface IPermissionService
{
    Task<List<PermissionGroupDto>> GetGroupedAsync();
}
