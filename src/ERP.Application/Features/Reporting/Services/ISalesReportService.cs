using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public interface ISalesReportService
{
    Task<List<DailySalesByStoreDto>> GetDailySalesByStoreAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
    Task<List<SalesByProductDto>> GetSalesByProductAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
    Task<List<SalesByCategoryDto>> GetSalesByCategoryAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
    Task<List<CashierPerformanceDto>> GetCashierPerformanceAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
    Task<List<PaymentMethodDistributionDto>> GetPaymentMethodDistributionAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
    Task<List<HourlyDensityDto>> GetHourlyDensityAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
    Task<List<ProfitabilityDto>> GetProfitabilityAsync(SalesReportFilterRequest filter, CancellationToken ct = default);
}
