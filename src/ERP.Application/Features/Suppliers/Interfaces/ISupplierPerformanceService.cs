using ERP.Application.Common;
using ERP.Application.Features.Suppliers.DTOs;
using ERP.Domain.Entities;

namespace ERP.Application.Features.Suppliers.Interfaces;

public interface ISupplierPerformanceService
{
    Task<List<PerformanceScoreResponse>> GetPerformanceAsync(Guid supplierId, int months = 12, CancellationToken ct = default);
    Task<PagedResult<PerformanceLogResponse>> GetPerformanceLogsAsync(Guid supplierId, PagedRequest request, CancellationToken ct = default);
    Task<List<SupplierRankingResponse>> GetRankingAsync(CancellationToken ct = default);
    Task<PerformanceScoreResponse> RecalculateAsync(Guid supplierId, string period, CancellationToken ct = default);
    Task LogEventAsync(Guid supplierId, SupplierPerformanceEventType eventType, string? docType = null, Guid? docId = null, string? notes = null, CancellationToken ct = default);
    Task<List<SupplierSuggestionResponse>> SuggestSupplierAsync(Guid productId, CancellationToken ct = default);
}
