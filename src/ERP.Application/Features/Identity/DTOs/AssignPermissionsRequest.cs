namespace ERP.Application.Features.Identity.DTOs;

public class AssignPermissionsRequest
{
    public List<Guid> PermissionIds { get; set; } = [];
}
