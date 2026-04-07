using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface IDiscrepancyService
{
    Task<PagedResult<TransferDiscrepancyDto>> GetPagedAsync(DiscrepancyFilterRequest filter, CancellationToken ct = default);
    Task<TransferDiscrepancyDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task StartInvestigationAsync(Guid id, CancellationToken ct = default);
    Task<TransferDiscrepancyActionDto> AddActionAsync(Guid discrepancyId, Guid lineId, AddDiscrepancyActionRequest request, CancellationToken ct = default);
    Task ResolveAsync(Guid id, ResolveDiscrepancyRequest request, CancellationToken ct = default);
    Task CloseAsync(Guid id, CancellationToken ct = default);
}
