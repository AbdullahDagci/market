using ERP.Application.Common;
using ERP.Application.Features.Finance.DTOs;
using ERP.Domain.Features.Finance.Entities;
using ERP.Domain.Features.Finance.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Finance.Services;

public class BankAccountService(DbContext db) : IBankAccountService
{
    public async Task<PagedResult<BankAccountDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<BankAccount>().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(x => x.Name.Contains(request.Search) || x.BankName.Contains(request.Search));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderBy(x => x.Name)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new BankAccountDto(x.Id, x.Name, x.BankName, x.AccountNumber, x.IBAN, x.Currency, x.Balance, x.IsActive))
            .ToListAsync(ct);

        return new PagedResult<BankAccountDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }

    public async Task<BankAccountDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var x = await db.Set<BankAccount>().FindAsync([id], ct);
        return x is null ? null : new BankAccountDto(x.Id, x.Name, x.BankName, x.AccountNumber, x.IBAN, x.Currency, x.Balance, x.IsActive);
    }

    public async Task<BankAccountDto> CreateAsync(CreateBankAccountRequest request, CancellationToken ct = default)
    {
        var entity = new BankAccount
        {
            Name = request.Name,
            BankName = request.BankName,
            AccountNumber = request.AccountNumber,
            IBAN = request.IBAN,
            Currency = request.Currency ?? "TRY"
        };
        db.Set<BankAccount>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new BankAccountDto(entity.Id, entity.Name, entity.BankName, entity.AccountNumber, entity.IBAN, entity.Currency, entity.Balance, entity.IsActive);
    }

    public async Task<BankAccountDto> UpdateAsync(Guid id, UpdateBankAccountRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<BankAccount>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"BankAccount {id} not found");
        entity.Name = request.Name;
        entity.BankName = request.BankName;
        entity.AccountNumber = request.AccountNumber;
        entity.IBAN = request.IBAN;
        entity.Currency = request.Currency;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);
        return new BankAccountDto(entity.Id, entity.Name, entity.BankName, entity.AccountNumber, entity.IBAN, entity.Currency, entity.Balance, entity.IsActive);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<BankAccount>().FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"BankAccount {id} not found");
        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<BankTransactionDto> AddTransactionAsync(Guid bankAccountId, CreateBankTransactionRequest request, CancellationToken ct = default)
    {
        var account = await db.Set<BankAccount>().FindAsync([bankAccountId], ct)
            ?? throw new KeyNotFoundException($"BankAccount {bankAccountId} not found");

        if (request.Type == BankTransactionType.In)
            account.Balance += request.Amount;
        else
            account.Balance -= request.Amount;

        var txn = new BankTransaction
        {
            BankAccountId = bankAccountId,
            Type = request.Type,
            Amount = request.Amount,
            Description = request.Description,
            DocumentRef = request.DocumentRef,
            TransactionDate = request.TransactionDate ?? DateTime.UtcNow,
            RunningBalance = account.Balance
        };
        db.Set<BankTransaction>().Add(txn);
        await db.SaveChangesAsync(ct);
        return new BankTransactionDto(txn.Id, txn.BankAccountId, txn.Type, txn.Amount, txn.Description, txn.DocumentRef, txn.TransactionDate, txn.RunningBalance);
    }

    public async Task<PagedResult<BankTransactionDto>> GetTransactionsAsync(Guid bankAccountId, PagedRequest request, CancellationToken ct = default)
    {
        var query = db.Set<BankTransaction>().Where(x => x.BankAccountId == bankAccountId);
        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.TransactionDate)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new BankTransactionDto(x.Id, x.BankAccountId, x.Type, x.Amount, x.Description, x.DocumentRef, x.TransactionDate, x.RunningBalance))
            .ToListAsync(ct);

        return new PagedResult<BankTransactionDto> { Items = items, TotalCount = totalCount, PageNumber = request.PageNumber, PageSize = request.PageSize };
    }
}
