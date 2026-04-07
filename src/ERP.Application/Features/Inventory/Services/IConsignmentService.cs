using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface IConsignmentService
{
    Task<PagedResult<ConsignmentStockDto>> GetPagedAsync(ConsignmentFilterRequest filter, CancellationToken ct = default);
    Task<ConsignmentStockDto> CreateAsync(CreateConsignmentRequest request, CancellationToken ct = default);
    Task ReturnAsync(Guid id, ConsignmentReturnRequest request, CancellationToken ct = default);
    Task<List<ConsignmentMovementDto>> GetMovementsAsync(Guid id, CancellationToken ct = default);
}
