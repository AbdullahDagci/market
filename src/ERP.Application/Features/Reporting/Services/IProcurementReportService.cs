using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public interface IProcurementReportService
{
    Task<ProcurementSummaryDto> GetSummaryAsync(ProcurementReportFilterRequest filter, CancellationToken ct = default);
    Task<List<SupplierPerformanceDto>> GetSupplierPerformanceAsync(ProcurementReportFilterRequest filter, CancellationToken ct = default);
    Task<List<SpendAnalysisDto>> GetSpendAnalysisAsync(ProcurementReportFilterRequest filter, CancellationToken ct = default);
}
