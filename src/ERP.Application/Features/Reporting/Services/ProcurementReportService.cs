using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public class ProcurementReportService : IProcurementReportService
{
    public Task<ProcurementSummaryDto> GetSummaryAsync(ProcurementReportFilterRequest filter, CancellationToken ct = default)
    {
        // Placeholder - requires Procurement entities which are being built by another agent
        return Task.FromResult(new ProcurementSummaryDto(0, 0, 0, 0));
    }

    public Task<List<SupplierPerformanceDto>> GetSupplierPerformanceAsync(ProcurementReportFilterRequest filter, CancellationToken ct = default)
    {
        return Task.FromResult(new List<SupplierPerformanceDto>());
    }

    public Task<List<SpendAnalysisDto>> GetSpendAnalysisAsync(ProcurementReportFilterRequest filter, CancellationToken ct = default)
    {
        return Task.FromResult(new List<SpendAnalysisDto>());
    }
}
