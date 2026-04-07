namespace ERP.Application.Features.Pricing.DTOs;

public record PriceLabelBatchResponse(Guid Id, string BatchNumber, Guid StoreId, string StoreName, string Status, int TotalLabels, int PrintedLabels, DateTime CreatedAt, List<PriceLabelItemResponse>? Items);
public record PriceLabelBatchListResponse(Guid Id, string BatchNumber, string StoreName, string Status, int TotalLabels, int PrintedLabels, DateTime CreatedAt);
public record PriceLabelItemResponse(Guid Id, Guid ProductId, string ProductName, string ProductCode, Guid? ProductVariantId, decimal? OldPrice, decimal NewPrice, string LabelSize, bool IsPrinted, DateTime? PrintedAt);
public record GenerateLabelBatchRequest(Guid StoreId, List<Guid> ProductIds);
