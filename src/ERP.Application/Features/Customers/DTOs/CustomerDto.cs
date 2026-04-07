using ERP.Domain.Enums;

namespace ERP.Application.Features.Customers.DTOs;

public record CustomerResponse(
    Guid Id,
    string Code,
    string Name,
    CustomerType CustomerType,
    string? Phone,
    string? Email,
    string? TaxNumber,
    string? TaxOffice,
    string? Notes,
    bool IsActive,
    DateTime CreatedAt,
    List<CustomerAddressResponse>? Addresses);

public record CustomerListResponse(
    Guid Id,
    string Code,
    string Name,
    CustomerType CustomerType,
    string? Phone,
    string? Email,
    bool IsActive);

public record CreateCustomerRequest(
    string Code,
    string Name,
    CustomerType CustomerType,
    string? Phone,
    string? Email,
    string? TaxNumber,
    string? TaxOffice,
    string? Notes);

public record UpdateCustomerRequest(
    string Name,
    CustomerType CustomerType,
    string? Phone,
    string? Email,
    string? TaxNumber,
    string? TaxOffice,
    string? Notes,
    bool IsActive);

public record CustomerAddressResponse(
    Guid Id,
    string Title,
    string AddressLine,
    string City,
    string? District,
    string? PostalCode,
    bool IsDefault);

public record CreateCustomerAddressRequest(
    string Title,
    string AddressLine,
    string City,
    string? District,
    string? PostalCode,
    bool IsDefault);

public record UpdateCustomerAddressRequest(
    string Title,
    string AddressLine,
    string City,
    string? District,
    string? PostalCode,
    bool IsDefault);
