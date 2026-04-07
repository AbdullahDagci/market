using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface IProductUnitService
{
    Task<PagedResult<ProductUnitDto>> GetPagedAsync(PagedRequest request, CancellationToken ct = default);
    Task<ProductUnitDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<ProductUnitLookupDto>> GetLookupAsync(CancellationToken ct = default);
    Task<ProductUnitDto> CreateAsync(CreateProductUnitRequest request, CancellationToken ct = default);
    Task<ProductUnitDto> UpdateAsync(Guid id, UpdateProductUnitRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
