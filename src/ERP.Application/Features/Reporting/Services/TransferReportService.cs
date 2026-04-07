using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public class TransferReportService : ITransferReportService
{
    public Task<TransferSummaryDto> GetSummaryAsync(TransferReportFilterRequest filter, CancellationToken ct = default)
    {
        // Placeholder - requires Transfer entities which are being built by another agent
        return Task.FromResult(new TransferSummaryDto(0, 0, 0, 0));
    }

    public Task<List<TransferDiscrepancyDto>> GetDiscrepancyReportAsync(TransferReportFilterRequest filter, CancellationToken ct = default)
    {
        return Task.FromResult(new List<TransferDiscrepancyDto>());
    }
}
