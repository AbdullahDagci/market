using ERP.Application.Features.Reporting.DTOs;

namespace ERP.Application.Features.Reporting.Services;

public interface IDashboardService
{
    Task<List<KpiCardDto>> GetKpiCardsAsync(DashboardFilterRequest filter, CancellationToken ct = default);
    Task<List<SalesTrendDto>> GetSalesTrendAsync(DashboardFilterRequest filter, CancellationToken ct = default);
    Task<List<HourlySalesDto>> GetHourlySalesAsync(DashboardFilterRequest filter, CancellationToken ct = default);
    Task<List<PaymentDistributionDto>> GetPaymentDistributionAsync(DashboardFilterRequest filter, CancellationToken ct = default);
    Task<List<CategorySalesDto>> GetCategorySalesAsync(DashboardFilterRequest filter, CancellationToken ct = default);
    Task<List<RecentSaleDto>> GetRecentSalesAsync(DashboardFilterRequest filter, int count = 10, CancellationToken ct = default);
    Task<List<CriticalAlertDto>> GetCriticalAlertsAsync(CancellationToken ct = default);
}
