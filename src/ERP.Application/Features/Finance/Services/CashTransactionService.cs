using ERP.Application.Common;
using ERP.Application.Features.Finance.DTOs;
using ERP.Domain.Features.Finance.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Finance.Services;

public class CashTransactionService(DbContext db) : ICashTransactionService
{
    public async Task<PagedResult<CashTransactionDto>> GetPagedAsync(CashTransactionFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<CashTransaction>().AsQueryable();
        if (filter.StoreId.HasValue) query = query.Where(x => x.StoreId == filter.StoreId.Value);
        if (filter.Type.HasValue) query = query.Where(x => x.Type == filter.Type.Value);
        if (filter.FromDate.HasValue) query = query.Where(x => x.TransactionDate >= filter.FromDate.Value);
        if (filter.ToDate.HasValue) query = query.Where(x => x.TransactionDate <= filter.ToDate.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.TransactionDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new CashTransactionDto(x.Id, x.StoreId, x.Type, x.Amount, x.Description, x.CashSessionId, x.TransactionDate))
            .ToListAsync(ct);

        return new PagedResult<CashTransactionDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<CashTransactionDto> CreateAsync(CreateCashTransactionRequest request, CancellationToken ct = default)
    {
        var entity = new CashTransaction
        {
            StoreId = request.StoreId,
            Type = request.Type,
            Amount = request.Amount,
            Description = request.Description,
            CashSessionId = request.CashSessionId,
            TransactionDate = DateTime.UtcNow
        };
        db.Set<CashTransaction>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new CashTransactionDto(entity.Id, entity.StoreId, entity.Type, entity.Amount, entity.Description, entity.CashSessionId, entity.TransactionDate);
    }
}
