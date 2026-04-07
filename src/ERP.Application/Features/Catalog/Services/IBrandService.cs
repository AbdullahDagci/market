using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface IBrandService
{
    Task<PagedResult<BrandDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<BrandDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<BrandLookupDto>> GetLookupAsync(CancellationToken ct = default);
    Task<BrandDto> CreateAsync(CreateBrandRequest request, CancellationToken ct = default);
    Task<BrandDto> UpdateAsync(Guid id, UpdateBrandRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
