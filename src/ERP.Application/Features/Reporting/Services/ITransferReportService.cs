using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public interface ITransferReportService
{
    Task<TransferSummaryDto> GetSummaryAsync(TransferReportFilterRequest filter, CancellationToken ct = default);
    Task<List<TransferDiscrepancyDto>> GetDiscrepancyReportAsync(TransferReportFilterRequest filter, CancellationToken ct = default);
}
