using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface ITransferReceiptService
{
    Task<PagedResult<TransferReceiptDto>> GetPagedAsync(int pageNumber, int pageSize, string? search = null, CancellationToken ct = default);
    Task<TransferReceiptDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<TransferReceiptDto> CreateAsync(Guid shipmentId, CreateReceiptRequest request, CancellationToken ct = default);
}
