using ERP.Application.Features.Reporting.DTOs;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Reporting.Services;

public class SalesReportService(DbContext db) : ISalesReportService
{
    public async Task<List<DailySalesByStoreDto>> GetDailySalesByStoreAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = GetBaseQuery(filter);
        return await query
            .GroupBy(s => new { s.StoreId, s.Store.Name, Date = s.SaleDate.Date })
            .Select(g => new DailySalesByStoreDto(g.Key.StoreId, g.Key.Name, g.Key.Date, g.Sum(s => s.GrandTotal), g.Count(), g.Count() > 0 ? g.Sum(s => s.GrandTotal) / g.Count() : 0))
            .OrderBy(x => x.Date).ThenBy(x => x.StoreName)
            .ToListAsync(ct);
    }

    public async Task<List<SalesByProductDto>> GetSalesByProductAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var items = await GetItemsQuery(filter)
            .Select(si => new { si.ProductId, si.ProductName, si.Quantity, si.LineTotal, si.LineCost })
            .ToListAsync(ct);

        var result = items
            .GroupBy(si => new { si.ProductId, si.ProductName })
            .Select(g =>
            {
                var totalSales = g.Sum(si => si.LineTotal);
                var totalCost = g.Sum(si => si.LineCost);
                var profit = totalSales - totalCost;
                var margin = totalSales != 0 ? profit / totalSales * 100 : 0;
                return new SalesByProductDto(g.Key.ProductId, g.Key.ProductName, g.Sum(si => si.Quantity), totalSales, totalCost, profit, margin);
            })
            .OrderByDescending(x => x.TotalSales)
            .ToList();

        return filter.Top.HasValue ? result.Take(filter.Top.Value).ToList() : result;
    }

    public async Task<List<SalesByCategoryDto>> GetSalesByCategoryAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = GetItemsQuery(filter);
        var total = await query.SumAsync(si => (decimal?)si.LineTotal, ct) ?? 1;

        return await query
            .Join(db.Set<Domain.Catalog.Entities.Product>(), si => si.ProductId, p => p.Id, (si, p) => new { si, p })
            .Join(db.Set<Domain.Catalog.Entities.Category>(), x => x.p.CategoryId, c => c.Id, (x, c) => new { x.si, CategoryName = c.Name })
            .GroupBy(x => x.CategoryName)
            .Select(g => new SalesByCategoryDto(g.Key, g.Sum(x => x.si.LineTotal), g.Count(), g.Sum(x => x.si.LineTotal) / total * 100))
            .OrderByDescending(x => x.TotalSales)
            .ToListAsync(ct);
    }

    public async Task<List<CashierPerformanceDto>> GetCashierPerformanceAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = GetBaseQuery(filter);
        return await query
            .GroupBy(s => s.SoldBy)
            .Select(g => new CashierPerformanceDto(g.Key, g.Count(), g.Sum(s => s.GrandTotal), g.Count() > 0 ? g.Sum(s => s.GrandTotal) / g.Count() : 0, 0))
            .OrderByDescending(x => x.TotalSales)
            .ToListAsync(ct);
    }

    public async Task<List<PaymentMethodDistributionDto>> GetPaymentMethodDistributionAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var saleIds = GetBaseQuery(filter).Select(s => s.Id);
        var paymentQuery = db.Set<Payment>().Where(p => saleIds.Contains(p.SaleId));
        var total = await paymentQuery.SumAsync(p => (decimal?)p.Amount, ct) ?? 1;

        return await paymentQuery
            .GroupBy(p => p.PaymentMethod)
            .Select(g => new PaymentMethodDistributionDto(g.Key.ToString(), g.Sum(p => p.Amount), g.Count(), g.Sum(p => p.Amount) / total * 100))
            .ToListAsync(ct);
    }

    public async Task<List<HourlyDensityDto>> GetHourlyDensityAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = GetBaseQuery(filter);
        return await query
            .GroupBy(s => new { s.SaleDate.Hour, DayOfWeek = (int)s.SaleDate.DayOfWeek })
            .Select(g => new HourlyDensityDto(g.Key.Hour, g.Key.DayOfWeek, g.Sum(s => s.GrandTotal), g.Count()))
            .OrderBy(x => x.DayOfWeek).ThenBy(x => x.Hour)
            .ToListAsync(ct);
    }

    public async Task<List<ProfitabilityDto>> GetProfitabilityAsync(SalesReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = GetItemsQuery(filter);
        return await query
            .GroupBy(si => new { si.ProductId, si.ProductName })
            .Select(g => new ProfitabilityDto(
                g.Key.ProductId, g.Key.ProductName,
                g.Sum(si => si.LineTotal), g.Sum(si => si.LineCost),
                g.Sum(si => si.LineTotal) - g.Sum(si => si.LineCost),
                g.Sum(si => si.LineTotal) != 0 ? (g.Sum(si => si.LineTotal) - g.Sum(si => si.LineCost)) / g.Sum(si => si.LineTotal) * 100 : 0))
            .OrderByDescending(x => x.Profit)
            .ToListAsync(ct);
    }

    private IQueryable<Sale> GetBaseQuery(SalesReportFilterRequest filter)
    {
        var from = DateTime.SpecifyKind(filter.FromDate, DateTimeKind.Utc);
        var to = DateTime.SpecifyKind(filter.ToDate, DateTimeKind.Utc);
        var query = db.Set<Sale>().Where(s => s.Status == SaleStatus.Completed && s.SaleDate >= from && s.SaleDate <= to);
        if (filter.StoreId.HasValue) query = query.Where(s => s.StoreId == filter.StoreId.Value);
        return query;
    }

    private IQueryable<SaleItem> GetItemsQuery(SalesReportFilterRequest filter)
    {
        var from = DateTime.SpecifyKind(filter.FromDate, DateTimeKind.Utc);
        var to = DateTime.SpecifyKind(filter.ToDate, DateTimeKind.Utc);
        var query = db.Set<SaleItem>()
            .Where(si => si.Sale.Status == SaleStatus.Completed && si.Sale.SaleDate >= from && si.Sale.SaleDate <= to);
        if (filter.StoreId.HasValue) query = query.Where(si => si.Sale.StoreId == filter.StoreId.Value);
        if (filter.ProductId.HasValue) query = query.Where(si => si.ProductId == filter.ProductId.Value);
        if (filter.CategoryId.HasValue)
            query = query.Where(si => db.Set<Domain.Catalog.Entities.Product>().Any(p => p.Id == si.ProductId && p.CategoryId == filter.CategoryId.Value));
        return query;
    }
}
