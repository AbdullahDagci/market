using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;

namespace ERP.Application.Features.Procurement.Services;

public interface IPurchaseRequestService
{
    Task<PagedResult<PurchaseRequestDto>> GetPagedAsync(PurchaseRequestFilterRequest filter, CancellationToken ct = default);
    Task<PurchaseRequestDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PurchaseRequestDto> CreateAsync(CreatePurchaseRequestRequest request, CancellationToken ct = default);
    Task<PurchaseRequestDto> UpdateAsync(Guid id, UpdatePurchaseRequestRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task SubmitAsync(Guid id, CancellationToken ct = default);
    Task ApproveAsync(Guid id, CancellationToken ct = default);
    Task RejectAsync(Guid id, RejectPurchaseRequestRequest request, CancellationToken ct = default);
    Task<RfqDto> ConvertToRfqAsync(Guid id, CancellationToken ct = default);
    Task<PurchaseOrderDto> ConvertToPoAsync(Guid id, CreatePurchaseOrderRequest request, CancellationToken ct = default);
}
