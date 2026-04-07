using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;

namespace ERP.Application.Features.Pricing.Interfaces;

public interface IPriceLabelService
{
    Task<PagedResult<PriceLabelBatchListResponse>> GetBatchesAsync(Guid? storeId, PagedRequest request, CancellationToken ct = default);
    Task<PriceLabelBatchResponse?> GetBatchByIdAsync(Guid id, CancellationToken ct = default);
    Task<PriceLabelBatchResponse> GenerateBatchAsync(GenerateLabelBatchRequest request, CancellationToken ct = default);
    Task MarkItemPrintedAsync(Guid batchId, Guid itemId, CancellationToken ct = default);
}
