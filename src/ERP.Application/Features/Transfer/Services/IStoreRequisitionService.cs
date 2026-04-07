using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface IStoreRequisitionService
{
    Task<PagedResult<StoreRequisitionDto>> GetPagedAsync(RequisitionFilterRequest filter, CancellationToken ct = default);
    Task<StoreRequisitionDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<StoreRequisitionDto> CreateAsync(CreateStoreRequisitionRequest request, CancellationToken ct = default);
    Task<StoreRequisitionDto> UpdateAsync(Guid id, UpdateStoreRequisitionRequest request, CancellationToken ct = default);
    Task SubmitAsync(Guid id, CancellationToken ct = default);
    Task ApproveAsync(Guid id, ApproveRequisitionRequest request, CancellationToken ct = default);
    Task RejectAsync(Guid id, RejectRequisitionRequest request, CancellationToken ct = default);
    Task CancelAsync(Guid id, CancellationToken ct = default);
    Task<TransferOrderDto> CreateTransferFromRequisitionAsync(Guid requisitionId, CancellationToken ct = default);
}
