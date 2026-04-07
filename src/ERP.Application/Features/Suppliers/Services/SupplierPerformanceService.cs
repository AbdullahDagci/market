using ERP.Application.Common;
using ERP.Application.Features.Suppliers.DTOs;
using ERP.Application.Features.Suppliers.Interfaces;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Entities;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Suppliers.Services;

public class SupplierPerformanceService(DbContext dbContext) : ISupplierPerformanceService
{
    private DbSet<SupplierPerformanceScore> Scores => dbContext.Set<SupplierPerformanceScore>();
    private DbSet<SupplierPerformanceLog> Logs => dbContext.Set<SupplierPerformanceLog>();
    private DbSet<Supplier> Suppliers => dbContext.Set<Supplier>();
    private DbSet<ProductSupplier> ProductSuppliers => dbContext.Set<ProductSupplier>();
    private DbSet<PurchaseContract> Contracts => dbContext.Set<PurchaseContract>();
    private DbSet<PurchaseContractLine> ContractLines => dbContext.Set<PurchaseContractLine>();
    private DbSet<QuotationResponseLine> QuotationLines => dbContext.Set<QuotationResponseLine>();
    private DbSet<RfqSupplier> RfqSuppliers => dbContext.Set<RfqSupplier>();

    public async Task<List<PerformanceScoreResponse>> GetPerformanceAsync(Guid supplierId, int months = 12, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        var cutoff = DateTime.UtcNow.AddMonths(-months).ToString("yyyy-MM");

        return await Scores
            .AsNoTracking()
            .Where(s => s.SupplierId == supplierId && string.Compare(s.Period, cutoff) >= 0)
            .OrderByDescending(s => s.Period)
            .Select(s => new PerformanceScoreResponse(
                s.Id,
                s.Period,
                s.DeliveryOnTimeRate,
                s.QuantityAccuracyRate,
                s.QualityScore,
                s.PriceCompetitivenessScore,
                s.OverallScore,
                s.EvaluatedAt))
            .ToListAsync(ct);
    }

    public async Task<PagedResult<PerformanceLogResponse>> GetPerformanceLogsAsync(Guid supplierId, PagedRequest request, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        var query = Logs.AsNoTracking().Where(l => l.SupplierId == supplierId);

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(l =>
                (l.Notes != null && l.Notes.ToLower().Contains(search)) ||
                (l.ReferenceDocumentType != null && l.ReferenceDocumentType.ToLower().Contains(search)));
        }

        query = request.SortBy?.ToLower() switch
        {
            "eventtype" => request.SortDescending ? query.OrderByDescending(l => l.EventType) : query.OrderBy(l => l.EventType),
            _ => query.OrderByDescending(l => l.CreatedAt)
        };

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(l => new PerformanceLogResponse(
                l.Id,
                l.EventType.ToString(),
                l.ReferenceDocumentType,
                l.ReferenceDocumentId,
                l.Notes,
                l.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<PerformanceLogResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<List<SupplierRankingResponse>> GetRankingAsync(CancellationToken ct = default)
    {
        // Two-step: first get latest period per supplier, then join
        var latestPeriods = await Scores
            .AsNoTracking()
            .GroupBy(s => s.SupplierId)
            .Select(g => new { SupplierId = g.Key, LatestPeriod = g.Max(s => s.Period) })
            .ToListAsync(ct);

        if (latestPeriods.Count == 0)
            return [];

        var supplierIds = latestPeriods.Select(x => x.SupplierId).ToList();
        var periodLookup = latestPeriods.ToDictionary(x => x.SupplierId, x => x.LatestPeriod);

        var scores = await Scores
            .AsNoTracking()
            .Where(s => supplierIds.Contains(s.SupplierId))
            .ToListAsync(ct);

        var suppliers = await Suppliers
            .AsNoTracking()
            .Where(s => supplierIds.Contains(s.Id))
            .ToDictionaryAsync(s => s.Id, ct);

        return scores
            .Where(s => periodLookup.TryGetValue(s.SupplierId, out var p) && s.Period == p)
            .Select(s => new SupplierRankingResponse(
                s.SupplierId,
                suppliers.TryGetValue(s.SupplierId, out var sup) ? sup.Code : "",
                sup?.Name ?? "",
                s.OverallScore,
                s.DeliveryOnTimeRate,
                s.QualityScore,
                s.Period))
            .OrderByDescending(r => r.OverallScore)
            .ToList();
    }

    public async Task<PerformanceScoreResponse> RecalculateAsync(Guid supplierId, string period, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        // Parse period to get date range
        if (!DateTime.TryParseExact(period + "-01", "yyyy-MM-dd",
                System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.None, out var periodStart))
            throw new ArgumentException($"Invalid period format '{period}'. Expected YYYY-MM.");

        var periodEnd = periodStart.AddMonths(1);

        // Get all logs for this supplier in this period
        var logs = await Logs
            .AsNoTracking()
            .Where(l => l.SupplierId == supplierId && l.CreatedAt >= periodStart && l.CreatedAt < periodEnd)
            .ToListAsync(ct);

        // Calculate delivery on-time rate
        var deliveryLogs = logs.Where(l =>
            l.EventType is SupplierPerformanceEventType.OnTimeDelivery
                or SupplierPerformanceEventType.LateDelivery
                or SupplierPerformanceEventType.EarlyDelivery).ToList();

        var deliveryOnTimeRate = deliveryLogs.Count > 0
            ? (decimal)deliveryLogs.Count(l => l.EventType == SupplierPerformanceEventType.OnTimeDelivery) / deliveryLogs.Count * 100m
            : 100m;

        // Calculate quantity accuracy rate
        var quantityLogs = logs.Where(l =>
            l.EventType is SupplierPerformanceEventType.ShortDelivery
                or SupplierPerformanceEventType.OverDelivery).ToList();

        // If there are delivery logs, accurate deliveries = total deliveries - short/over
        var totalDeliveries = deliveryLogs.Count > 0 ? deliveryLogs.Count : 1;
        var inaccurateDeliveries = quantityLogs.Count;
        var quantityAccuracyRate = Math.Max(0, (decimal)(totalDeliveries - inaccurateDeliveries) / totalDeliveries * 100m);

        // Calculate quality score (0-10 scale)
        var qualityIssues = logs.Count(l => l.EventType == SupplierPerformanceEventType.QualityIssue);
        var returnIssues = logs.Count(l => l.EventType == SupplierPerformanceEventType.ReturnProcessed);
        var qualityScore = Math.Max(0m, 10m - (qualityIssues * 2m) - (returnIssues * 1m));

        // Calculate price competitiveness score (0-10 scale)
        var priceIncreases = logs.Count(l => l.EventType == SupplierPerformanceEventType.PriceIncrease);
        var priceDecreases = logs.Count(l => l.EventType == SupplierPerformanceEventType.PriceDecrease);
        var priceCompetitivenessScore = Math.Clamp(5m + (priceDecreases * 1m) - (priceIncreases * 1.5m), 0m, 10m);

        // Formula: (DeliveryOnTimeRate * 0.30) + (QuantityAccuracy * 0.25) + (Quality * 10 * 0.25) + (PriceCompetitiveness * 10 * 0.20)
        var overallScore = (deliveryOnTimeRate * 0.30m)
                         + (quantityAccuracyRate * 0.25m)
                         + (qualityScore * 10m * 0.25m)
                         + (priceCompetitivenessScore * 10m * 0.20m);

        overallScore = Math.Round(overallScore, 2);

        // Upsert the score
        var existing = await Scores
            .FirstOrDefaultAsync(s => s.SupplierId == supplierId && s.Period == period, ct);

        if (existing is not null)
        {
            existing.DeliveryOnTimeRate = Math.Round(deliveryOnTimeRate, 2);
            existing.QuantityAccuracyRate = Math.Round(quantityAccuracyRate, 2);
            existing.QualityScore = Math.Round(qualityScore, 1);
            existing.PriceCompetitivenessScore = Math.Round(priceCompetitivenessScore, 1);
            existing.OverallScore = overallScore;
            existing.EvaluatedAt = DateTime.UtcNow;
        }
        else
        {
            existing = new SupplierPerformanceScore
            {
                SupplierId = supplierId,
                Period = period,
                DeliveryOnTimeRate = Math.Round(deliveryOnTimeRate, 2),
                QuantityAccuracyRate = Math.Round(quantityAccuracyRate, 2),
                QualityScore = Math.Round(qualityScore, 1),
                PriceCompetitivenessScore = Math.Round(priceCompetitivenessScore, 1),
                OverallScore = overallScore,
                EvaluatedAt = DateTime.UtcNow
            };
            Scores.Add(existing);
        }

        await dbContext.SaveChangesAsync(ct);

        return new PerformanceScoreResponse(
            existing.Id,
            existing.Period,
            existing.DeliveryOnTimeRate,
            existing.QuantityAccuracyRate,
            existing.QualityScore,
            existing.PriceCompetitivenessScore,
            existing.OverallScore,
            existing.EvaluatedAt);
    }

    public async Task LogEventAsync(Guid supplierId, SupplierPerformanceEventType eventType, string? docType = null, Guid? docId = null, string? notes = null, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        var log = new SupplierPerformanceLog
        {
            Id = Guid.NewGuid(),
            SupplierId = supplierId,
            EventType = eventType,
            ReferenceDocumentType = docType,
            ReferenceDocumentId = docId,
            Notes = notes,
            CreatedAt = DateTime.UtcNow
        };

        Logs.Add(log);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<List<SupplierSuggestionResponse>> SuggestSupplierAsync(Guid productId, CancellationToken ct = default)
    {
        // Find ProductSupplier records for given product
        var productSuppliers = await ProductSuppliers
            .AsNoTracking()
            .Where(ps => ps.ProductId == productId)
            .ToListAsync(ct);

        if (productSuppliers.Count == 0)
            return [];

        var supplierIds = productSuppliers.Select(ps => ps.SupplierId).Distinct().ToList();

        // Get suppliers
        var suppliers = await Suppliers
            .AsNoTracking()
            .Where(s => supplierIds.Contains(s.Id) && s.IsActive)
            .ToDictionaryAsync(s => s.Id, ct);

        // Get latest performance score per supplier (two-step to avoid LINQ translation issue)
        var allScores = await Scores
            .AsNoTracking()
            .Where(s => supplierIds.Contains(s.SupplierId))
            .ToListAsync(ct);

        var latestScores = allScores
            .GroupBy(s => s.SupplierId)
            .ToDictionary(g => g.Key, g => g.OrderByDescending(s => s.Period).First());

        // Get active contract prices for this product
        var contractPrices = await ContractLines
            .AsNoTracking()
            .Where(cl => cl.ProductId == productId)
            .Join(
                Contracts.AsNoTracking().Where(c => c.Status == PurchaseContractStatus.Active),
                cl => cl.PurchaseContractId,
                c => c.Id,
                (cl, c) => new { c.SupplierId, cl.AgreedPrice })
            .Where(x => supplierIds.Contains(x.SupplierId))
            .GroupBy(x => x.SupplierId)
            .Select(g => new { SupplierId = g.Key, Price = g.Min(x => x.AgreedPrice) })
            .ToDictionaryAsync(x => x.SupplierId, x => x.Price, ct);

        // Get latest quotation prices per supplier for this product
        var quotePrices = await QuotationLines
            .AsNoTracking()
            .Where(ql => ql.ProductId == productId)
            .Join(
                dbContext.Set<QuotationResponse>().AsNoTracking(),
                ql => ql.QuotationResponseId,
                qr => qr.Id,
                (ql, qr) => new { qr.RfqSupplierId, ql.UnitPrice, qr.ResponseDate })
            .Join(
                RfqSuppliers.AsNoTracking().Where(rs => supplierIds.Contains(rs.SupplierId)),
                x => x.RfqSupplierId,
                rs => rs.Id,
                (x, rs) => new { rs.SupplierId, x.UnitPrice, x.ResponseDate })
            .GroupBy(x => x.SupplierId)
            .Select(g => new { SupplierId = g.Key, Price = g.OrderByDescending(x => x.ResponseDate).First().UnitPrice })
            .ToDictionaryAsync(x => x.SupplierId, x => x.Price, ct);

        // Build suggestions
        var suggestions = new List<SupplierSuggestionResponse>();

        foreach (var ps in productSuppliers)
        {
            if (!suppliers.TryGetValue(ps.SupplierId, out var supplier))
                continue;

            decimal? contractPrice = contractPrices.TryGetValue(ps.SupplierId, out var cp) ? cp : null;
            decimal? quotePrice = quotePrices.TryGetValue(ps.SupplierId, out var qp) ? qp : null;
            latestScores.TryGetValue(ps.SupplierId, out var score);
            var performanceScore = score?.OverallScore ?? 0m;
            var avgDeliveryDays = (decimal)ps.LeadTimeDays;

            var reason = contractPrice.HasValue
                ? "Active contract"
                : ps.IsPreferred
                    ? "Preferred supplier"
                    : performanceScore >= 70m
                        ? "High performance"
                        : "Available supplier";

            suggestions.Add(new SupplierSuggestionResponse(
                supplier.Id,
                supplier.Code,
                supplier.Name,
                contractPrice,
                quotePrice,
                performanceScore,
                avgDeliveryDays,
                reason));
        }

        // Sort by: contract price (has contract first, then lowest) -> performance score -> delivery time
        return suggestions
            .OrderByDescending(s => s.ContractPrice.HasValue)
            .ThenBy(s => s.ContractPrice ?? decimal.MaxValue)
            .ThenByDescending(s => s.PerformanceScore)
            .ThenBy(s => s.AvgDeliveryDays)
            .ToList();
    }
}
