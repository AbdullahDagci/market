using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface ITaxProfileService
{
    Task<PagedResult<TaxProfileDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<TaxProfileDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<TaxProfileDto> CreateAsync(CreateTaxProfileRequest request, CancellationToken ct = default);
    Task<TaxProfileDto> UpdateAsync(Guid id, UpdateTaxProfileRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
