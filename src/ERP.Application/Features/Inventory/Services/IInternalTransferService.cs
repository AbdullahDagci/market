using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface IInternalTransferService
{
    Task<PagedResult<InternalTransferDto>> GetPagedAsync(InternalTransferFilterRequest filter, CancellationToken ct = default);
    Task<InternalTransferDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<InternalTransferDto> CreateAsync(CreateInternalTransferRequest request, CancellationToken ct = default);
    Task<InternalTransferDto> CompleteAsync(Guid id, CancellationToken ct = default);
}
