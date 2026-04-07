namespace ERP.Application.Features.Suppliers.DTOs;

public record SupplierResponse(
    Guid Id,
    string Code,
    string Name,
    string? TaxNumber,
    string? TaxOffice,
    bool IsActive,
    DateTime CreatedAt,
    List<SupplierContactResponse>? Contacts,
    List<SupplierAddressResponse>? Addresses,
    List<SupplierPaymentTermResponse>? PaymentTerms);

public record SupplierListResponse(
    Guid Id,
    string Code,
    string Name,
    string? TaxNumber,
    bool IsActive);

public record CreateSupplierRequest(
    string Code,
    string Name,
    string? TaxNumber,
    string? TaxOffice);

public record UpdateSupplierRequest(
    string Name,
    string? TaxNumber,
    string? TaxOffice,
    bool IsActive);

public record SupplierContactResponse(
    Guid Id,
    string Name,
    string? Phone,
    string? Email,
    bool IsPrimary);

public record CreateSupplierContactRequest(
    string Name,
    string? Phone,
    string? Email,
    bool IsPrimary);

public record UpdateSupplierContactRequest(
    string Name,
    string? Phone,
    string? Email,
    bool IsPrimary);

public record SupplierAddressResponse(
    Guid Id,
    string Title,
    string AddressLine,
    string City,
    string? District);

public record CreateSupplierAddressRequest(
    string Title,
    string AddressLine,
    string City,
    string? District);

public record UpdateSupplierAddressRequest(
    string Title,
    string AddressLine,
    string City,
    string? District);

public record SupplierPaymentTermResponse(
    Guid Id,
    int DayCount,
    string? Description);

public record CreateSupplierPaymentTermRequest(
    int DayCount,
    string? Description);

public record UpdateSupplierPaymentTermRequest(
    int DayCount,
    string? Description);
