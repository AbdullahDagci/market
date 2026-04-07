using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;

namespace ERP.Application.Features.Customers.Services;

public interface ICustomerService
{
    Task<CustomerResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<CustomerListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<CustomerResponse> CreateAsync(CreateCustomerRequest request, CancellationToken ct = default);
    Task<CustomerResponse> UpdateAsync(Guid id, UpdateCustomerRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);

    Task<CustomerAddressResponse> AddAddressAsync(Guid customerId, CreateCustomerAddressRequest request, CancellationToken ct = default);
    Task<CustomerAddressResponse> UpdateAddressAsync(Guid customerId, Guid addressId, UpdateCustomerAddressRequest request, CancellationToken ct = default);
    Task DeleteAddressAsync(Guid customerId, Guid addressId, CancellationToken ct = default);
}
