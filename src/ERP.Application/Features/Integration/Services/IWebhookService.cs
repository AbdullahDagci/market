using ERP.Application.Common;
using ERP.Application.Features.Integration.DTOs;

namespace ERP.Application.Features.Integration.Services;

public interface IWebhookService
{
    Task<PagedResult<WebhookDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<WebhookDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<WebhookDto> CreateAsync(CreateWebhookRequest request, CancellationToken ct = default);
    Task<WebhookDto> UpdateAsync(Guid id, UpdateWebhookRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
