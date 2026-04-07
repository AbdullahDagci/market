using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;

namespace ERP.Application.Features.Customers.Services;

public interface ICardCategoryService
{
    Task<CardCategoryResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<CardCategoryResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<CardCategoryResponse> CreateAsync(CreateCardCategoryRequest request, CancellationToken ct = default);
    Task<CardCategoryResponse> UpdateAsync(Guid id, UpdateCardCategoryRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
