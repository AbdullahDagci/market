using ERP.Application.Common;
using ERP.Application.Features.Warehouses.DTOs;
using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Warehouses.Services;

public class WarehouseService(DbContext dbContext) : IWarehouseService
{
    private DbSet<Warehouse> Warehouses => dbContext.Set<Warehouse>();
    private DbSet<WarehouseZone> Zones => dbContext.Set<WarehouseZone>();
    private DbSet<WarehouseLocation> Locations => dbContext.Set<WarehouseLocation>();

    public async Task<WarehouseResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Warehouses
            .Include(w => w.Zones)
                .ThenInclude(z => z.Locations)
            .FirstOrDefaultAsync(w => w.Id == id, ct)
            ?? throw new KeyNotFoundException($"Warehouse with id '{id}' not found.");

        return MapToResponse(entity);
    }

    public async Task<PagedResult<WarehouseListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Warehouses.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(w => w.Name.ToLower().Contains(search) ||
                                     w.Code.ToLower().Contains(search));
        }

        query = request.SortBy?.ToLower() switch
        {
            "name" => request.SortDescending ? query.OrderByDescending(w => w.Name) : query.OrderBy(w => w.Name),
            "code" => request.SortDescending ? query.OrderByDescending(w => w.Code) : query.OrderBy(w => w.Code),
            _ => query.OrderByDescending(w => w.CreatedAt)
        };

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(w => new WarehouseListResponse(w.Id, w.Code, w.Name, w.City, w.IsDefault, w.IsActive))
            .ToListAsync(ct);

        return new PagedResult<WarehouseListResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<WarehouseResponse> CreateAsync(CreateWarehouseRequest request, CancellationToken ct = default)
    {
        if (await Warehouses.AnyAsync(w => w.Code == request.Code, ct))
            throw new InvalidOperationException($"Warehouse with code '{request.Code}' already exists.");

        if (request.IsDefault)
            await Warehouses.Where(w => w.IsDefault)
                .ExecuteUpdateAsync(s => s.SetProperty(w => w.IsDefault, false), ct);

        var entity = new Warehouse
        {
            Code = request.Code,
            Name = request.Name,
            City = request.City,
            District = request.District,
            Address = request.Address,
            IsDefault = request.IsDefault
        };

        Warehouses.Add(entity);
        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task<WarehouseResponse> UpdateAsync(Guid id, UpdateWarehouseRequest request, CancellationToken ct = default)
    {
        var entity = await Warehouses
            .Include(w => w.Zones).ThenInclude(z => z.Locations)
            .FirstOrDefaultAsync(w => w.Id == id, ct)
            ?? throw new KeyNotFoundException($"Warehouse with id '{id}' not found.");

        if (request.IsDefault && !entity.IsDefault)
            await Warehouses.Where(w => w.IsDefault && w.Id != id)
                .ExecuteUpdateAsync(s => s.SetProperty(w => w.IsDefault, false), ct);

        entity.Name = request.Name;
        entity.City = request.City;
        entity.District = request.District;
        entity.Address = request.Address;
        entity.IsDefault = request.IsDefault;
        entity.IsActive = request.IsActive;

        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Warehouses.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Warehouse with id '{id}' not found.");

        Warehouses.Remove(entity);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<WarehouseZoneResponse> AddZoneAsync(Guid warehouseId, CreateWarehouseZoneRequest request, CancellationToken ct = default)
    {
        if (!await Warehouses.AnyAsync(w => w.Id == warehouseId, ct))
            throw new KeyNotFoundException($"Warehouse with id '{warehouseId}' not found.");

        if (await Zones.AnyAsync(z => z.WarehouseId == warehouseId && z.Code == request.Code, ct))
            throw new InvalidOperationException($"Zone with code '{request.Code}' already exists in this warehouse.");

        var zone = new WarehouseZone
        {
            WarehouseId = warehouseId,
            Code = request.Code,
            Name = request.Name,
            ZoneType = request.ZoneType
        };

        Zones.Add(zone);
        await dbContext.SaveChangesAsync(ct);
        return MapZoneToResponse(zone);
    }

    public async Task<WarehouseZoneResponse> UpdateZoneAsync(Guid warehouseId, Guid zoneId, UpdateWarehouseZoneRequest request, CancellationToken ct = default)
    {
        var zone = await Zones.Include(z => z.Locations)
            .FirstOrDefaultAsync(z => z.Id == zoneId && z.WarehouseId == warehouseId, ct)
            ?? throw new KeyNotFoundException($"Zone with id '{zoneId}' not found.");

        zone.Code = request.Code;
        zone.Name = request.Name;
        zone.ZoneType = request.ZoneType;

        await dbContext.SaveChangesAsync(ct);
        return MapZoneToResponse(zone);
    }

    public async Task DeleteZoneAsync(Guid warehouseId, Guid zoneId, CancellationToken ct = default)
    {
        var zone = await Zones.FirstOrDefaultAsync(z => z.Id == zoneId && z.WarehouseId == warehouseId, ct)
            ?? throw new KeyNotFoundException($"Zone with id '{zoneId}' not found.");

        Zones.Remove(zone);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<WarehouseLocationResponse> AddLocationAsync(Guid warehouseId, Guid zoneId, CreateWarehouseLocationRequest request, CancellationToken ct = default)
    {
        if (!await Zones.AnyAsync(z => z.Id == zoneId && z.WarehouseId == warehouseId, ct))
            throw new KeyNotFoundException($"Zone with id '{zoneId}' not found.");

        var location = new WarehouseLocation
        {
            ZoneId = zoneId,
            Code = request.Code,
            Aisle = request.Aisle,
            Rack = request.Rack,
            Shelf = request.Shelf
        };

        Locations.Add(location);
        await dbContext.SaveChangesAsync(ct);
        return new WarehouseLocationResponse(location.Id, location.Code, location.Aisle, location.Rack, location.Shelf);
    }

    public async Task<WarehouseLocationResponse> UpdateLocationAsync(Guid warehouseId, Guid zoneId, Guid locationId, UpdateWarehouseLocationRequest request, CancellationToken ct = default)
    {
        var location = await Locations
            .Include(l => l.Zone)
            .FirstOrDefaultAsync(l => l.Id == locationId && l.ZoneId == zoneId && l.Zone.WarehouseId == warehouseId, ct)
            ?? throw new KeyNotFoundException($"Location with id '{locationId}' not found.");

        location.Code = request.Code;
        location.Aisle = request.Aisle;
        location.Rack = request.Rack;
        location.Shelf = request.Shelf;

        await dbContext.SaveChangesAsync(ct);
        return new WarehouseLocationResponse(location.Id, location.Code, location.Aisle, location.Rack, location.Shelf);
    }

    public async Task DeleteLocationAsync(Guid warehouseId, Guid zoneId, Guid locationId, CancellationToken ct = default)
    {
        var location = await Locations
            .Include(l => l.Zone)
            .FirstOrDefaultAsync(l => l.Id == locationId && l.ZoneId == zoneId && l.Zone.WarehouseId == warehouseId, ct)
            ?? throw new KeyNotFoundException($"Location with id '{locationId}' not found.");

        Locations.Remove(location);
        await dbContext.SaveChangesAsync(ct);
    }

    private static WarehouseResponse MapToResponse(Warehouse w) => new(
        w.Id, w.Code, w.Name, w.City, w.District, w.Address, w.IsDefault, w.IsActive, w.CreatedAt,
        w.Zones?.Select(MapZoneToResponse).ToList());

    private static WarehouseZoneResponse MapZoneToResponse(WarehouseZone z) => new(
        z.Id, z.Code, z.Name, z.ZoneType,
        z.Locations?.Select(l => new WarehouseLocationResponse(l.Id, l.Code, l.Aisle, l.Rack, l.Shelf)).ToList());
}
