using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface IProductTagService
{
    Task<List<ProductTagDto>> GetAllAsync(CancellationToken ct = default);
    Task<List<ProductTagLookupDto>> GetLookupAsync(CancellationToken ct = default);
    Task<ProductTagDto> CreateAsync(CreateProductTagRequest request, CancellationToken ct = default);
    Task<ProductTagDto> UpdateAsync(Guid id, UpdateProductTagRequest request, CancellationToken ct = default);
}
