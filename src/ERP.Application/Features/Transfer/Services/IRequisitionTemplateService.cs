using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface IRequisitionTemplateService
{
    Task<PagedResult<TemplateListResponse>> GetPagedAsync(TemplateFilterRequest filter, CancellationToken ct = default);
    Task<TemplateResponse?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<TemplateResponse> CreateAsync(CreateTemplateRequest request, CancellationToken ct = default);
    Task<TemplateResponse> UpdateAsync(Guid id, UpdateTemplateRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<StoreRequisitionDto> CreateRequisitionFromTemplateAsync(Guid templateId, CancellationToken ct = default);
}
