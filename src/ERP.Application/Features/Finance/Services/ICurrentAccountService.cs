using ERP.Application.Common;
using ERP.Application.Features.Finance.DTOs;

namespace ERP.Application.Features.Finance.Services;

public interface ICurrentAccountService
{
    Task<PagedResult<CurrentAccountDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<CurrentAccountDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<CurrentAccountDto> CreateAsync(CreateCurrentAccountRequest request, CancellationToken ct = default);
    Task<CurrentAccountDto> UpdateAsync(Guid id, UpdateCurrentAccountRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<CurrentAccountTransactionDto> AddTransactionAsync(Guid accountId, AddTransactionRequest request, CancellationToken ct = default);
    Task<PagedResult<CurrentAccountTransactionDto>> GetStatementAsync(Guid accountId, AccountStatementRequest request, CancellationToken ct = default);
}
