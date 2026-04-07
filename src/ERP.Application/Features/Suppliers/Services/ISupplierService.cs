using ERP.Application.Common;
using ERP.Application.Features.Suppliers.DTOs;

namespace ERP.Application.Features.Suppliers.Services;

public interface ISupplierService
{
    Task<SupplierResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<SupplierListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);
    Task<SupplierResponse> CreateAsync(CreateSupplierRequest request, CancellationToken ct = default);
    Task<SupplierResponse> UpdateAsync(Guid id, UpdateSupplierRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);

    Task<SupplierContactResponse> AddContactAsync(Guid supplierId, CreateSupplierContactRequest request, CancellationToken ct = default);
    Task<SupplierContactResponse> UpdateContactAsync(Guid supplierId, Guid contactId, UpdateSupplierContactRequest request, CancellationToken ct = default);
    Task DeleteContactAsync(Guid supplierId, Guid contactId, CancellationToken ct = default);

    Task<SupplierAddressResponse> AddAddressAsync(Guid supplierId, CreateSupplierAddressRequest request, CancellationToken ct = default);
    Task<SupplierAddressResponse> UpdateAddressAsync(Guid supplierId, Guid addressId, UpdateSupplierAddressRequest request, CancellationToken ct = default);
    Task DeleteAddressAsync(Guid supplierId, Guid addressId, CancellationToken ct = default);

    Task<SupplierPaymentTermResponse> AddPaymentTermAsync(Guid supplierId, CreateSupplierPaymentTermRequest request, CancellationToken ct = default);
    Task<SupplierPaymentTermResponse> UpdatePaymentTermAsync(Guid supplierId, Guid termId, UpdateSupplierPaymentTermRequest request, CancellationToken ct = default);
    Task DeletePaymentTermAsync(Guid supplierId, Guid termId, CancellationToken ct = default);
}
