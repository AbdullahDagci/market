using ERP.Application.Common;
using ERP.Application.Features.Integration.DTOs;

namespace ERP.Application.Features.Integration.Services;

public interface IIntegrationLogService
{
    Task<PagedResult<IntegrationLogDto>> GetPagedAsync(IntegrationLogFilterRequest filter, CancellationToken ct = default);
    Task<IntegrationLogDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
}
