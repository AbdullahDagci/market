using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface ITransferOrderService
{
    Task<PagedResult<TransferOrderDto>> GetPagedAsync(TransferOrderFilterRequest filter, CancellationToken ct = default);
    Task<TransferOrderDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<TransferOrderDto> CreateAsync(CreateTransferOrderRequest request, CancellationToken ct = default);
    Task<TransferOrderDto> UpdateAsync(Guid id, UpdateTransferOrderRequest request, CancellationToken ct = default);
    Task ApproveAsync(Guid id, CancellationToken ct = default);
    Task CancelAsync(Guid id, string? reason, CancellationToken ct = default);
    Task<List<TransferOrderLookupDto>> LookupAsync(string? search, CancellationToken ct = default);
}
