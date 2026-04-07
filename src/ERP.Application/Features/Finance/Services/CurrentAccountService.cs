using ERP.Application.Common;
using ERP.Application.Features.Finance.DTOs;
using ERP.Domain.Features.Finance.Entities;
using ERP.Domain.Features.Finance.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Finance.Services;

public class CurrentAccountService(DbContext db) : ICurrentAccountService
{
    public async Task<PagedResult<CurrentAccountDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<CurrentAccount>().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.Name.Contains(request.Search) || x.Code.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderBy(x => x.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new CurrentAccountDto(x.Id, x.Code, x.Name, x.AccountType, x.EntityId, x.Balance, x.Phone, x.Email, x.Notes))
            .ToListAsync(ct);

        return new PagedResult<CurrentAccountDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<CurrentAccountDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var x = await db.Set<CurrentAccount>().FindAsync([id], ct);
        return x is null ? null : new CurrentAccountDto(x.Id, x.Code, x.Name, x.AccountType, x.EntityId, x.Balance, x.Phone, x.Email, x.Notes);
    }

    public async Task<CurrentAccountDto> CreateAsync(CreateCurrentAccountRequest request, CancellationToken ct = default)
    {
        var exists = await db.Set<CurrentAccount>().AnyAsync(x => x.Code == request.Code, ct);
        if (exists) throw new InvalidOperationException($"Account code {request.Code} already exists");

        var entity = new CurrentAccount
        {
            Code = request.Code,
            Name = request.Name,
            AccountType = request.AccountType,
            EntityId = request.EntityId,
            Phone = request.Phone,
            Email = request.Email,
            Notes = request.Notes
        };
        db.Set<CurrentAccount>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new CurrentAccountDto(entity.Id, entity.Code, entity.Name, entity.AccountType, entity.EntityId, entity.Balance, entity.Phone, entity.Email, entity.Notes);
    }

    public async Task<CurrentAccountDto> UpdateAsync(Guid id, UpdateCurrentAccountRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<CurrentAccount>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"CurrentAccount {id} not found");
        entity.Name = request.Name;
        entity.Phone = request.Phone;
        entity.Email = request.Email;
        entity.Notes = request.Notes;
        await db.SaveChangesAsync(ct);
        return new CurrentAccountDto(entity.Id, entity.Code, entity.Name, entity.AccountType, entity.EntityId, entity.Balance, entity.Phone, entity.Email, entity.Notes);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<CurrentAccount>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"CurrentAccount {id} not found");
        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<CurrentAccountTransactionDto> AddTransactionAsync(Guid accountId, AddTransactionRequest request, CancellationToken ct = default)
    {
        var account = await db.Set<CurrentAccount>().FindAsync([accountId], ct)
            ?? throw new KeyNotFoundException($"CurrentAccount {accountId} not found");

        if (request.TransactionType == TransactionType.Debit)
            account.Balance -= request.Amount;
        else
            account.Balance += request.Amount;

        var txn = new CurrentAccountTransaction
        {
            AccountId = accountId,
            TransactionType = request.TransactionType,
            Amount = request.Amount,
            DocumentType = request.DocumentType,
            DocumentId = request.DocumentId,
            Description = request.Description,
            TransactionDate = request.TransactionDate ?? DateTime.UtcNow,
            RunningBalance = account.Balance
        };
        db.Set<CurrentAccountTransaction>().Add(txn);
        await db.SaveChangesAsync(ct);

        return new CurrentAccountTransactionDto(txn.Id, txn.AccountId, txn.TransactionType, txn.Amount, txn.DocumentType, txn.DocumentId, txn.Description, txn.TransactionDate, txn.RunningBalance);
    }

    public async Task<PagedResult<CurrentAccountTransactionDto>> GetStatementAsync(Guid accountId, AccountStatementRequest request, CancellationToken ct = default)
    {
        var query = db.Set<CurrentAccountTransaction>().Where(x => x.AccountId == accountId);
        if (request.FromDate.HasValue) query = query.Where(x => x.TransactionDate >= request.FromDate.Value);
        if (request.ToDate.HasValue) query = query.Where(x => x.TransactionDate <= request.ToDate.Value);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.TransactionDate)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new CurrentAccountTransactionDto(x.Id, x.AccountId, x.TransactionType, x.Amount, x.DocumentType, x.DocumentId, x.Description, x.TransactionDate, x.RunningBalance))
            .ToListAsync(ct);

        return new PagedResult<CurrentAccountTransactionDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }
}
