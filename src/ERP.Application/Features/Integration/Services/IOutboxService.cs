using ERP.Application.Common;
using ERP.Application.Features.Integration.DTOs;

namespace ERP.Application.Features.Integration.Services;

public interface IOutboxService
{
    Task<PagedResult<OutboxMessageDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task PublishAsync(string eventType, string payload, CancellationToken ct = default);
    Task<List<OutboxMessageDto>> GetPendingAsync(int batchSize = 50, CancellationToken ct = default);
    Task MarkProcessedAsync(Guid id, CancellationToken ct = default);
    Task MarkFailedAsync(Guid id, string error, CancellationToken ct = default);
}
