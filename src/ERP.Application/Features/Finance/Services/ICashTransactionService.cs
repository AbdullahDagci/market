using ERP.Application.Common;
using ERP.Application.Features.Finance.DTOs;

namespace ERP.Application.Features.Finance.Services;

public interface ICashTransactionService
{
    Task<PagedResult<CashTransactionDto>> GetPagedAsync(CashTransactionFilterRequest filter, CancellationToken ct = default);
    Task<CashTransactionDto> CreateAsync(CreateCashTransactionRequest request, CancellationToken ct = default);
}
