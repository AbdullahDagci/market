namespace ERP.Application.Features.Identity.DTOs;

public class UpdateUserRequest
{
    public string FullName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public List<Guid> RoleIds { get; set; } = [];
}
