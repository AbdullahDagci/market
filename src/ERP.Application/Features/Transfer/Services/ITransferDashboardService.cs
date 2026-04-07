using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface ITransferDashboardService
{
    Task<TransferDashboardDto> GetDashboardAsync(CancellationToken ct = default);
}
