namespace ERP.Application.Features.Identity.DTOs;

public class UpdateScopesRequest
{
    public List<Guid> StoreIds { get; set; } = [];
    public List<Guid> WarehouseIds { get; set; } = [];
}
