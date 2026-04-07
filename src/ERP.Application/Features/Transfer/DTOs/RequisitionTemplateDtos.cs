namespace ERP.Application.Features.Transfer.DTOs;

// ── Requisition Template ──

public record TemplateResponse(
    Guid Id,
    string Name,
    Guid StoreId,
    string StoreName,
    string? Description,
    bool IsActive,
    int UsageCount,
    List<TemplateLineResponse> Lines,
    DateTime CreatedAt);

public record TemplateLineResponse(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string ProductCode,
    Guid? ProductVariantId,
    string? VariantName,
    Guid UnitId,
    string UnitName,
    decimal DefaultQuantity,
    int SortOrder);

public record TemplateListResponse(
    Guid Id,
    string Name,
    string StoreName,
    int LineCount,
    int UsageCount,
    bool IsActive);

public class CreateTemplateRequest
{
    public string Name { get; set; } = string.Empty;
    public Guid StoreId { get; set; }
    public string? Description { get; set; }
    public List<CreateTemplateLineRequest> Lines { get; set; } = [];
}

public class CreateTemplateLineRequest
{
    public Guid ProductId { get; set; }
    public Guid? ProductVariantId { get; set; }
    public Guid UnitId { get; set; }
    public decimal DefaultQuantity { get; set; }
    public int SortOrder { get; set; }
}

public class UpdateTemplateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public List<CreateTemplateLineRequest> Lines { get; set; } = [];
}

public class TemplateFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? StoreId { get; set; }
    public bool? IsActive { get; set; }
}
