using ERP.Application.Common;
using ERP.Application.Features.Stores.DTOs;

namespace ERP.Application.Features.Stores.Services;

public interface IStoreService
{
    Task<StoreResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<StoreListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<StoreResponse> CreateAsync(CreateStoreRequest request, CancellationToken ct = default);
    Task<StoreResponse> UpdateAsync(Guid id, UpdateStoreRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);

    Task<StoreCashRegisterResponse> AddCashRegisterAsync(Guid storeId, CreateStoreCashRegisterRequest request, CancellationToken ct = default);
    Task<StoreCashRegisterResponse> UpdateCashRegisterAsync(Guid storeId, Guid registerId, UpdateStoreCashRegisterRequest request, CancellationToken ct = default);
    Task DeleteCashRegisterAsync(Guid storeId, Guid registerId, CancellationToken ct = default);

    Task<StoreSectionResponse> AddSectionAsync(Guid storeId, CreateStoreSectionRequest request, CancellationToken ct = default);
    Task<StoreSectionResponse> UpdateSectionAsync(Guid storeId, Guid sectionId, UpdateStoreSectionRequest request, CancellationToken ct = default);
    Task DeleteSectionAsync(Guid storeId, Guid sectionId, CancellationToken ct = default);
}
