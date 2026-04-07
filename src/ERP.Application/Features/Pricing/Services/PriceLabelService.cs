using ERP.Application.Common;
using ERP.Application.Features.Pricing.DTOs;
using ERP.Application.Features.Pricing.Interfaces;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Entities;
using ERP.Domain.Features.Pricing.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Pricing.Services;

public class PriceLabelService(DbContext db) : IPriceLabelService
{
    public async Task<PagedResult<PriceLabelBatchListResponse>> GetBatchesAsync(Guid? storeId, PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<PriceLabelBatch>()
            .Include(x => x.Store)
            .AsQueryable();

        if (storeId.HasValue)
            query = query.Where(x => x.StoreId == storeId.Value);

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.BatchNumber.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new PriceLabelBatchListResponse(
                x.Id, x.BatchNumber, x.Store.Name, x.Status.ToString(),
                x.TotalLabels, x.PrintedLabels, x.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<PriceLabelBatchListResponse> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<PriceLabelBatchResponse?> GetBatchByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await db.Set<PriceLabelBatch>()
            .Include(x => x.Store)
            .Include(x => x.Items).ThenInclude(i => i.Product)
            .Where(x => x.Id == id)
            .Select(x => new PriceLabelBatchResponse(
                x.Id, x.BatchNumber, x.StoreId, x.Store.Name, x.Status.ToString(),
                x.TotalLabels, x.PrintedLabels, x.CreatedAt,
                x.Items.Select(i => new PriceLabelItemResponse(
                    i.Id, i.ProductId, i.Product.Name, i.Product.Code,
                    i.ProductVariantId, i.OldPrice, i.NewPrice,
                    i.LabelSize.ToString(), i.IsPrinted, i.PrintedAt)).ToList()))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<PriceLabelBatchResponse> GenerateBatchAsync(GenerateLabelBatchRequest request, CancellationToken ct = default)
    {
        var store = await db.Set<Store>().FindAsync([request.StoreId], ct)
            ?? throw new KeyNotFoundException($"Store {request.StoreId} not found");

        var products = await db.Set<Product>()
            .Where(x => request.ProductIds.Contains(x.Id))
            .ToListAsync(ct);

        if (products.Count == 0)
            throw new InvalidOperationException("No valid products found for the provided IDs.");

        var batchNumber = $"PLB-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpper()}";

        var batch = new PriceLabelBatch
        {
            BatchNumber = batchNumber,
            StoreId = request.StoreId,
            Status = PriceLabelStatus.Pending,
            TotalLabels = products.Count,
            PrintedLabels = 0
        };

        var items = products.Select(p => new PriceLabelItem
        {
            PriceLabelBatchId = batch.Id,
            ProductId = p.Id,
            NewPrice = 0, // Price to be resolved from price list/override context
            LabelSize = LabelSize.Standard,
            IsPrinted = false
        }).ToList();

        batch.Items = items;
        db.Set<PriceLabelBatch>().Add(batch);
        await db.SaveChangesAsync(ct);

        return new PriceLabelBatchResponse(
            batch.Id, batch.BatchNumber, batch.StoreId, store.Name,
            batch.Status.ToString(), batch.TotalLabels, batch.PrintedLabels, batch.CreatedAt,
            batch.Items.Select(i =>
            {
                var product = products.First(p => p.Id == i.ProductId);
                return new PriceLabelItemResponse(
                    i.Id, i.ProductId, product.Name, product.Code,
                    i.ProductVariantId, i.OldPrice, i.NewPrice,
                    i.LabelSize.ToString(), i.IsPrinted, i.PrintedAt);
            }).ToList());
    }

    public async Task MarkItemPrintedAsync(Guid batchId, Guid itemId, CancellationToken ct = default)
    {
        var item = await db.Set<PriceLabelItem>()
            .FirstOrDefaultAsync(x => x.Id == itemId && x.PriceLabelBatchId == batchId, ct)
            ?? throw new KeyNotFoundException($"PriceLabelItem {itemId} not found in batch {batchId}");

        item.IsPrinted = true;
        item.PrintedAt = DateTime.UtcNow;

        var batch = await db.Set<PriceLabelBatch>()
            .Include(x => x.Items)
            .FirstAsync(x => x.Id == batchId, ct);

        batch.PrintedLabels = batch.Items.Count(x => x.IsPrinted);
        batch.Status = batch.PrintedLabels >= batch.TotalLabels
            ? PriceLabelStatus.Printed
            : PriceLabelStatus.PartiallyPrinted;

        await db.SaveChangesAsync(ct);
    }
}
