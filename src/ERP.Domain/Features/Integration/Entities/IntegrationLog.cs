using ERP.Domain.Common;
using ERP.Domain.Features.Integration.Enums;

namespace ERP.Domain.Features.Integration.Entities;

public class IntegrationLog : BaseEntity
{
    public IntegrationDirection Direction { get; set; }
    public string System { get; set; } = string.Empty;
    public string Operation { get; set; } = string.Empty;
    public bool IsSuccess { get; set; }
    public string? Request { get; set; }
    public string? Response { get; set; }
    public string? ErrorMessage { get; set; }
    public int? DurationMs { get; set; }
}
