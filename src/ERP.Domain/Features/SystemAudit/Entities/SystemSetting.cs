using ERP.Domain.Common;

namespace ERP.Domain.Features.SystemAudit.Entities;

public class SystemSetting : BaseEntity
{
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string? Category { get; set; }
    public string? Description { get; set; }
    public string? DataType { get; set; } = "string";
}
