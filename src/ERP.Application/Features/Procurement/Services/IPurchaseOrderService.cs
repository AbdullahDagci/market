using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;

namespace ERP.Application.Features.Procurement.Services;

public interface IPurchaseOrderService
{
    Task<PagedResult<PurchaseOrderDto>> GetPagedAsync(PurchaseOrderFilterRequest filter, CancellationToken ct = default);
    Task<PurchaseOrderDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderRequest request, CancellationToken ct = default);
    Task<PurchaseOrderDto> UpdateAsync(Guid id, UpdatePurchaseOrderRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task ApproveAsync(Guid id, CancellationToken ct = default);
    Task CancelAsync(Guid id, CancelPurchaseOrderRequest request, CancellationToken ct = default);
    Task<List<PurchaseOrderLookupDto>> LookupAsync(string? search, CancellationToken ct = default);
}
