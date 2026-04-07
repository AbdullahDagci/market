using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;

namespace ERP.Application.Features.Procurement.Services;

public interface IRfqService
{
    Task<PagedResult<RfqDto>> GetPagedAsync(RfqFilterRequest filter, CancellationToken ct = default);
    Task<RfqDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<RfqDto> CreateAsync(CreateRfqRequest request, CancellationToken ct = default);
    Task<RfqDto> UpdateAsync(Guid id, UpdateRfqRequest request, CancellationToken ct = default);
    Task SendAsync(Guid id, CancellationToken ct = default);
    Task CloseAsync(Guid id, CancellationToken ct = default);
    Task<QuotationResponseDto> CreateResponseAsync(Guid rfqId, Guid supplierId, CreateQuotationResponseRequest request, CancellationToken ct = default);
    Task<QuotationResponseDto> UpdateResponseAsync(Guid responseId, CreateQuotationResponseRequest request, CancellationToken ct = default);
    Task<List<QuotationComparisonDto>> GetComparisonAsync(Guid rfqId, CancellationToken ct = default);
    Task<QuotationEvaluationDto> EvaluateAsync(Guid rfqId, CreateQuotationEvaluationRequest request, CancellationToken ct = default);
    Task<QuotationEvaluationDto?> GetEvaluationAsync(Guid rfqId, CancellationToken ct = default);
    Task<List<PurchaseOrderDto>> CreatePosFromEvaluationAsync(Guid rfqId, Guid warehouseId, CancellationToken ct = default);
}
