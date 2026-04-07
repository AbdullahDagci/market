using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;

namespace ERP.Application.Features.Inventory.Services;

public interface IReorderService
{
    Task<PagedResult<ReorderSuggestionDto>> GetSuggestionsPagedAsync(ReorderFilterRequest filter, CancellationToken ct = default);
    Task ConvertToRequestAsync(ConvertSuggestionsRequest request, CancellationToken ct = default);
    Task DismissAsync(Guid id, CancellationToken ct = default);
}
