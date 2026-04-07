using ERP.Application.Features.Reporting.DTOs;
using ERP.Domain.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Reporting.Services;

public class DashboardService(DbContext db) : IDashboardService
{
    public async Task<List<KpiCardDto>> GetKpiCardsAsync(DashboardFilterRequest filter, CancellationToken ct = default)
    {
        var from = filter.FromDate ?? DateTime.UtcNow.Date;
        var to = filter.ToDate ?? DateTime.UtcNow;

        var salesQuery = db.Set<Sale>().Where(s => s.Status == SaleStatus.Completed && s.SaleDate >= from && s.SaleDate <= to);
        if (filter.StoreId.HasValue) salesQuery = salesQuery.Where(s => s.StoreId == filter.StoreId.Value);

        var totalSales = await salesQuery.SumAsync(s => (decimal?)s.GrandTotal, ct) ?? 0;
        var txCount = await salesQuery.CountAsync(ct);
        var avgBasket = txCount > 0 ? totalSales / txCount : 0;

        return
        [
            new("Total Sales", totalSales, null, null, "TRY"),
            new("Transactions", txCount, null, null, null),
            new("Avg Basket", avgBasket, null, null, "TRY")
        ];
    }

    public async Task<List<SalesTrendDto>> GetSalesTrendAsync(DashboardFilterRequest filter, CancellationToken ct = default)
    {
        var from = filter.FromDate ?? DateTime.UtcNow.AddDays(-30);
        var to = filter.ToDate ?? DateTime.UtcNow;

        var query = db.Set<Sale>().Where(s => s.Status == SaleStatus.Completed && s.SaleDate >= from && s.SaleDate <= to);
        if (filter.StoreId.HasValue) query = query.Where(s => s.StoreId == filter.StoreId.Value);

        return await query
            .GroupBy(s => s.SaleDate.Date)
            .Select(g => new SalesTrendDto(g.Key, g.Sum(s => s.GrandTotal), g.Count()))
            .OrderBy(x => x.Date)
            .ToListAsync(ct);
    }

    public async Task<List<HourlySalesDto>> GetHourlySalesAsync(DashboardFilterRequest filter, CancellationToken ct = default)
    {
        var from = filter.FromDate ?? DateTime.UtcNow.Date;
        var to = filter.ToDate ?? DateTime.UtcNow;

        var query = db.Set<Sale>().Where(s => s.Status == SaleStatus.Completed && s.SaleDate >= from && s.SaleDate <= to);
        if (filter.StoreId.HasValue) query = query.Where(s => s.StoreId == filter.StoreId.Value);

        return await query
            .GroupBy(s => s.SaleDate.Hour)
            .Select(g => new HourlySalesDto(g.Key, g.Sum(s => s.GrandTotal), g.Count()))
            .OrderBy(x => x.Hour)
            .ToListAsync(ct);
    }

    public async Task<List<PaymentDistributionDto>> GetPaymentDistributionAsync(DashboardFilterRequest filter, CancellationToken ct = default)
    {
        var from = filter.FromDate ?? DateTime.UtcNow.Date;
        var to = filter.ToDate ?? DateTime.UtcNow;

        var query = db.Set<Payment>()
            .Where(p => p.Sale.Status == SaleStatus.Completed && p.Sale.SaleDate >= from && p.Sale.SaleDate <= to);
        if (filter.StoreId.HasValue) query = query.Where(p => p.Sale.StoreId == filter.StoreId.Value);

        var total = await query.SumAsync(p => (decimal?)p.Amount, ct) ?? 1;

        return await query
            .GroupBy(p => p.PaymentMethod)
            .Select(g => new PaymentDistributionDto(g.Key.ToString(), g.Sum(p => p.Amount), g.Count(), g.Sum(p => p.Amount) / total * 100))
            .ToListAsync(ct);
    }

    public async Task<List<CategorySalesDto>> GetCategorySalesAsync(DashboardFilterRequest filter, CancellationToken ct = default)
    {
        var from = filter.FromDate ?? DateTime.UtcNow.Date;
        var to = filter.ToDate ?? DateTime.UtcNow;

        var query = db.Set<SaleItem>()
            .Where(si => si.Sale.Status == SaleStatus.Completed && si.Sale.SaleDate >= from && si.Sale.SaleDate <= to);
        if (filter.StoreId.HasValue) query = query.Where(si => si.Sale.StoreId == filter.StoreId.Value);

        var total = await query.SumAsync(si => (decimal?)si.LineTotal, ct) ?? 1;

        return await query
            .Join(db.Set<Domain.Catalog.Entities.Product>(), si => si.ProductId, p => p.Id, (si, p) => new { si, p })
            .Join(db.Set<Domain.Catalog.Entities.Category>(), x => x.p.CategoryId, c => c.Id, (x, c) => new { x.si, CategoryName = c.Name })
            .GroupBy(x => x.CategoryName)
            .Select(g => new CategorySalesDto(g.Key, g.Sum(x => x.si.LineTotal), g.Sum(x => x.si.LineTotal) / total * 100))
            .OrderByDescending(x => x.TotalSales)
            .ToListAsync(ct);
    }

    public async Task<List<RecentSaleDto>> GetRecentSalesAsync(DashboardFilterRequest filter, int count = 10, CancellationToken ct = default)
    {
        var query = db.Set<Sale>().Where(s => s.Status == SaleStatus.Completed);
        if (filter.StoreId.HasValue) query = query.Where(s => s.StoreId == filter.StoreId.Value);

        return await query
            .OrderByDescending(s => s.SaleDate)
            .Take(count)
            .Select(s => new RecentSaleDto(s.Id, s.SaleNumber, s.SaleDate, s.GrandTotal, s.Store.Name, s.SoldBy))
            .ToListAsync(ct);
    }

    public async Task<List<CriticalAlertDto>> GetCriticalAlertsAsync(CancellationToken ct = default)
    {
        var alerts = await db.Set<StockAlert>()
            .Where(a => !a.IsResolved)
            .OrderByDescending(a => a.CreatedAt)
            .Take(10)
            .Select(a => new CriticalAlertDto("StockAlert", a.Message, a.Severity.ToString(), "StockAlert", a.Id))
            .ToListAsync(ct);
        return alerts;
    }
}
