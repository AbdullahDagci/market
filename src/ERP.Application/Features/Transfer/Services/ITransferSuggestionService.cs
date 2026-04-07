using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface ITransferSuggestionService
{
    Task<PagedResult<SuggestionListResponse>> GetPagedAsync(SuggestionFilterRequest filter, CancellationToken ct = default);
    Task<SuggestionResponse?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task AcceptAsync(Guid id, CancellationToken ct = default);
    Task RejectAsync(Guid id, CancellationToken ct = default);
}
