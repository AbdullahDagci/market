using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public interface IInventoryReportService
{
    Task<List<StockStatusDto>> GetStockStatusAsync(InventoryReportFilterRequest filter, CancellationToken ct = default);
    Task<List<ValuationDto>> GetValuationAsync(InventoryReportFilterRequest filter, CancellationToken ct = default);
    Task<List<AbcAnalysisDto>> GetAbcAnalysisAsync(InventoryReportFilterRequest filter, CancellationToken ct = default);
    Task<List<CriticalStockDto>> GetCriticalStockAsync(InventoryReportFilterRequest filter, CancellationToken ct = default);
    Task<List<ExpiryReportDto>> GetExpiryReportAsync(InventoryReportFilterRequest filter, CancellationToken ct = default);
    Task<List<DeadStockDto>> GetDeadStockAsync(InventoryReportFilterRequest filter, CancellationToken ct = default);
}
