using ERP.Domain.Enums;

namespace ERP.Application.Features.Stores.DTOs;

public record StoreResponse(
    Guid Id,
    string Code,
    string Name,
    string? City,
    string? District,
    string? Address,
    string? Phone,
    bool IsActive,
    DateTime CreatedAt,
    List<StoreCashRegisterResponse>? CashRegisters,
    List<StoreSectionResponse>? Sections);

public record StoreListResponse(
    Guid Id,
    string Code,
    string Name,
    string? City,
    string? Phone,
    bool IsActive);

public record CreateStoreRequest(
    string Code,
    string Name,
    string? City,
    string? District,
    string? Address,
    string? Phone);

public record UpdateStoreRequest(
    string Name,
    string? City,
    string? District,
    string? Address,
    string? Phone,
    bool IsActive);

public record StoreCashRegisterResponse(
    Guid Id,
    string RegisterNumber,
    string? Name,
    bool IsActive);

public record CreateStoreCashRegisterRequest(
    string RegisterNumber,
    string? Name);

public record UpdateStoreCashRegisterRequest(
    string RegisterNumber,
    string? Name,
    bool IsActive);

public record StoreSectionResponse(
    Guid Id,
    string Code,
    string Name);

public record CreateStoreSectionRequest(
    string Code,
    string Name);

public record UpdateStoreSectionRequest(
    string Code,
    string Name);

public record OkcDeviceResponse(
    Guid Id,
    Guid StoreId,
    string? StoreName,
    Guid? CashRegisterId,
    string? CashRegisterNumber,
    string Brand,
    string Model,
    string SerialNumber,
    OkcConnectionType ConnectionType,
    string? IpAddress,
    int? Port,
    OkcDeviceStatus Status);

public record OkcDeviceListResponse(
    Guid Id,
    string? StoreName,
    string Brand,
    string Model,
    string SerialNumber,
    OkcDeviceStatus Status);

public record CreateOkcDeviceRequest(
    Guid StoreId,
    Guid? CashRegisterId,
    string Brand,
    string Model,
    string SerialNumber,
    OkcConnectionType ConnectionType,
    string? IpAddress,
    int? Port);

public record UpdateOkcDeviceRequest(
    Guid? CashRegisterId,
    string Brand,
    string Model,
    string SerialNumber,
    OkcConnectionType ConnectionType,
    string? IpAddress,
    int? Port);

public record ChangeOkcDeviceStatusRequest(
    OkcDeviceStatus Status);

public record ZReportResponse(
    Guid Id,
    Guid OkcDeviceId,
    int ReportNumber,
    DateTime ReportDate,
    decimal TotalSales,
    decimal TotalReturns,
    decimal TotalVat,
    decimal CashTotal,
    decimal CardTotal);

public record CreateZReportRequest(
    int ReportNumber,
    DateTime ReportDate,
    decimal TotalSales,
    decimal TotalReturns,
    decimal TotalVat,
    decimal CashTotal,
    decimal CardTotal);
