using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface ITransferShipmentService
{
    Task<PagedResult<TransferShipmentDto>> GetPagedAsync(int pageNumber, int pageSize, string? search = null, CancellationToken ct = default);
    Task<TransferShipmentDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<TransferShipmentDto> CreateAsync(Guid transferOrderId, CreateShipmentRequest request, CancellationToken ct = default);
}
