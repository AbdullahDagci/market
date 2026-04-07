using ERP.Application.Common;
using ERP.Application.Features.Finance.DTOs;

namespace ERP.Application.Features.Finance.Services;

public interface IBankAccountService
{
    Task<PagedResult<BankAccountDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<BankAccountDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<BankAccountDto> CreateAsync(CreateBankAccountRequest request, CancellationToken ct = default);
    Task<BankAccountDto> UpdateAsync(Guid id, UpdateBankAccountRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<BankTransactionDto> AddTransactionAsync(Guid bankAccountId, CreateBankTransactionRequest request, CancellationToken ct = default);
    Task<PagedResult<BankTransactionDto>> GetTransactionsAsync(Guid bankAccountId, PagedRequest request, CancellationToken ct = default);
}
