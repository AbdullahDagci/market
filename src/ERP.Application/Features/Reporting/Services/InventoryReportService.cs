using ERP.Application.Features.Reporting.DTOs;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Reporting.Services;

public class InventoryReportService(DbContext db) : IInventoryReportService
{
    public async Task<List<StockStatusDto>> GetStockStatusAsync(InventoryReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryBalance>().AsQueryable();
        if (filter.LocationId.HasValue) query = query.Where(x => x.LocationId == filter.LocationId.Value);

        return await query
            .Join(db.Set<Product>(), b => b.ProductId, p => p.Id, (b, p) => new { b, p })
            .Join(db.Set<Category>(), x => x.p.CategoryId, c => c.Id, (x, c) => new { x.b, x.p, c })
            .Select(x => new StockStatusDto(x.b.ProductId, x.p.Name, x.c.Name, x.b.LocationId, "", x.b.Quantity, 0, 0, 0))
            .ToListAsync(ct);
    }

    public async Task<List<ValuationDto>> GetValuationAsync(InventoryReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryBalance>().AsQueryable();
        if (filter.LocationId.HasValue) query = query.Where(x => x.LocationId == filter.LocationId.Value);

        return await query
            .Join(db.Set<Product>(), b => b.ProductId, p => p.Id, (b, p) => new { b, p })
            .Select(x => new ValuationDto(x.b.ProductId, x.p.Name, x.b.Quantity, x.b.AverageCost, x.b.Quantity * x.b.AverageCost))
            .OrderByDescending(x => x.TotalValue)
            .ToListAsync(ct);
    }

    public async Task<List<AbcAnalysisDto>> GetAbcAnalysisAsync(InventoryReportFilterRequest filter, CancellationToken ct = default)
    {
        var sales = await db.Set<Domain.Sales.Entities.SaleItem>()
            .GroupBy(si => new { si.ProductId, si.ProductName })
            .Select(g => new { g.Key.ProductId, g.Key.ProductName, TotalSales = g.Sum(si => si.LineTotal) })
            .OrderByDescending(x => x.TotalSales)
            .ToListAsync(ct);

        var grandTotal = sales.Sum(x => x.TotalSales);
        if (grandTotal == 0) return [];

        decimal cumulative = 0;
        return sales.Select(x =>
        {
            cumulative += x.TotalSales;
            var pct = cumulative / grandTotal * 100;
            var classification = pct <= 80 ? "A" : pct <= 95 ? "B" : "C";
            return new AbcAnalysisDto(x.ProductId, x.ProductName, "", x.TotalSales, pct, classification);
        }).ToList();
    }

    public async Task<List<CriticalStockDto>> GetCriticalStockAsync(InventoryReportFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<InventoryBalance>().AsQueryable();
        if (filter.LocationId.HasValue) query = query.Where(x => x.LocationId == filter.LocationId.Value);

        return await query
            .Join(db.Set<Product>(), b => b.ProductId, p => p.Id, (b, p) => new { b, p })
            .Join(db.Set<ProductStockPolicy>(), x => x.p.Id, sp => sp.ProductId, (x, sp) => new { x.b, x.p, sp })
            .Where(x => x.b.Quantity <= x.sp.ReorderPoint)
            .Select(x => new CriticalStockDto(x.b.ProductId, x.p.Name, x.b.LocationId, "", x.b.Quantity, x.sp.ReorderPoint, x.sp.MinStockLevel))
            .ToListAsync(ct);
    }

    public async Task<List<ExpiryReportDto>> GetExpiryReportAsync(InventoryReportFilterRequest filter, CancellationToken ct = default)
    {
        var daysThreshold = filter.DaysThreshold ?? 30;
        var cutoff = DateTime.UtcNow.AddDays(daysThreshold);

        return await db.Set<InventoryLot>()
            .Where(l => l.ExpiryDate != null && l.ExpiryDate <= cutoff && l.Status == Domain.Inventory.Enums.LotStatus.Active)
            .Join(db.Set<Product>(), l => l.ProductId, p => p.Id, (l, p) => new { l, p })
            .Join(db.Set<InventoryBalance>(), x => x.l.Id, b => b.LotId, (x, b) => new { x.l, x.p, b })
            .Where(x => x.b.Quantity > 0)
            .Select(x => new ExpiryReportDto(x.l.ProductId, x.p.Name, x.l.LotNumber, x.l.ExpiryDate!.Value, x.b.Quantity, (int)(x.l.ExpiryDate.Value - DateTime.UtcNow).TotalDays))
            .OrderBy(x => x.DaysToExpiry)
            .ToListAsync(ct);
    }

    public async Task<List<DeadStockDto>> GetDeadStockAsync(InventoryReportFilterRequest filter, CancellationToken ct = default)
    {
        var daysThreshold = filter.DaysThreshold ?? 90;
        var cutoff = DateTime.UtcNow.AddDays(-daysThreshold);

        return await db.Set<InventoryBalance>()
            .Where(b => b.Quantity > 0 && b.UpdatedAt < cutoff)
            .Join(db.Set<Product>(), b => b.ProductId, p => p.Id, (b, p) => new { b, p })
            .Select(x => new DeadStockDto(x.b.ProductId, x.p.Name, x.b.Quantity, x.b.Quantity * x.b.AverageCost, x.b.UpdatedAt, x.b.UpdatedAt.HasValue ? (int)(DateTime.UtcNow - x.b.UpdatedAt.Value).TotalDays : 0))
            .OrderByDescending(x => x.Value)
            .ToListAsync(ct);
    }
}
