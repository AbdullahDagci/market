using ERP.Domain.Enums;

namespace ERP.Application.Features.Warehouses.DTOs;

public record WarehouseResponse(
    Guid Id,
    string Code,
    string Name,
    string? City,
    string? District,
    string? Address,
    bool IsDefault,
    bool IsActive,
    DateTime CreatedAt,
    List<WarehouseZoneResponse>? Zones);

public record WarehouseListResponse(
    Guid Id,
    string Code,
    string Name,
    string? City,
    bool IsDefault,
    bool IsActive);

public record CreateWarehouseRequest(
    string Code,
    string Name,
    string? City,
    string? District,
    string? Address,
    bool IsDefault);

public record UpdateWarehouseRequest(
    string Name,
    string? City,
    string? District,
    string? Address,
    bool IsDefault,
    bool IsActive);

public record WarehouseZoneResponse(
    Guid Id,
    string Code,
    string Name,
    ZoneType ZoneType,
    List<WarehouseLocationResponse>? Locations);

public record CreateWarehouseZoneRequest(
    string Code,
    string Name,
    ZoneType ZoneType);

public record UpdateWarehouseZoneRequest(
    string Code,
    string Name,
    ZoneType ZoneType);

public record WarehouseLocationResponse(
    Guid Id,
    string Code,
    string? Aisle,
    string? Rack,
    string? Shelf);

public record CreateWarehouseLocationRequest(
    string Code,
    string? Aisle,
    string? Rack,
    string? Shelf);

public record UpdateWarehouseLocationRequest(
    string Code,
    string? Aisle,
    string? Rack,
    string? Shelf);
