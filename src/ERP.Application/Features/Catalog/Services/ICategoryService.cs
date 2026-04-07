using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface ICategoryService
{
    Task<List<CategoryDto>> GetTreeAsync(CancellationToken ct = default);
    Task<CategoryDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<CategoryLookupDto>> GetLookupAsync(CancellationToken ct = default);
    Task<CategoryDto> CreateAsync(CreateCategoryRequest request, CancellationToken ct = default);
    Task<CategoryDto> UpdateAsync(Guid id, UpdateCategoryRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
