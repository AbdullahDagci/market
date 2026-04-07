using ERP.Application.Common;
using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Transfer.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Transfer.Services;

public class WaybillService(
    DbContext db,
    ICurrentUserService currentUser) : IWaybillService
{
    public async Task<PagedResult<WaybillDto>> GetPagedAsync(WaybillFilterRequest filter, CancellationToken ct = default)
    {
        var query = db.Set<Waybill>().AsNoTracking().AsQueryable();

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.DateFrom.HasValue)
            query = query.Where(x => x.WaybillDate >= filter.DateFrom.Value);
        if (filter.DateTo.HasValue)
            query = query.Where(x => x.WaybillDate <= filter.DateTo.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.WaybillNumber.Contains(filter.Search));

        var totalCount = await query.CountAsync(ct);

        query = filter.SortBy?.ToLowerInvariant() switch
        {
            "waybillnumber" => filter.SortDescending ? query.OrderByDescending(x => x.WaybillNumber) : query.OrderBy(x => x.WaybillNumber),
            "waybilldate" => filter.SortDescending ? query.OrderByDescending(x => x.WaybillDate) : query.OrderBy(x => x.WaybillDate),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };

        var items = await query
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new WaybillDto(
                x.Id, x.WaybillNumber, x.TransferShipmentId, null,
                x.WaybillDate, x.WaybillType, x.SourceName, x.SourceAddress,
                x.DestName, x.DestAddress, x.VehiclePlate, x.DriverName, x.DriverTC,
                x.CarrierName, x.Status, x.TotalPackages, x.TotalWeight, x.Notes,
                x.PrintedBy, x.PrintedAt, x.DeliveredAt, x.ReceivedByName, x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<WaybillDto> { Items = items, TotalCount = totalCount, PageNumber = filter.PageNumber, PageSize = filter.PageSize };
    }

    public async Task<WaybillDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Waybill>()
            .AsNoTracking()
            .Include(x => x.Lines)
            .Include(x => x.TransferShipment)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        return MapToDto(entity);
    }

    public async Task<WaybillDto> UpdateAsync(Guid id, UpdateWaybillRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<Waybill>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Waybill not found");

        if (entity.Status != WaybillStatus.Created)
            throw new InvalidOperationException("Only Created waybills can be updated");

        if (request.VehiclePlate != null) entity.VehiclePlate = request.VehiclePlate;
        if (request.DriverName != null) entity.DriverName = request.DriverName;
        if (request.DriverTC != null) entity.DriverTC = request.DriverTC;
        if (request.CarrierName != null) entity.CarrierName = request.CarrierName;
        if (request.TotalPackages.HasValue) entity.TotalPackages = request.TotalPackages.Value;
        entity.TotalWeight = request.TotalWeight ?? entity.TotalWeight;
        if (request.Notes != null) entity.Notes = request.Notes;

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(id, ct))!;
    }

    public async Task PrintAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Waybill>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Waybill not found");

        entity.PrintedBy = currentUser.UserName ?? "system";
        entity.PrintedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task MarkInTransitAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Waybill>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Waybill not found");

        if (entity.Status != WaybillStatus.Created)
            throw new InvalidOperationException("Only Created waybills can be marked InTransit");

        if (entity.PrintedAt is null)
            throw new InvalidOperationException("Waybill must be printed before marking InTransit");

        entity.Status = WaybillStatus.InTransit;
        await db.SaveChangesAsync(ct);
    }

    public async Task CancelAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<Waybill>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Waybill not found");

        if (entity.Status == WaybillStatus.InTransit || entity.Status == WaybillStatus.Delivered)
            throw new InvalidOperationException("InTransit or Delivered waybills cannot be cancelled");

        entity.Status = WaybillStatus.Cancelled;
        await db.SaveChangesAsync(ct);
    }

    public async Task<WaybillDto?> GetPrintDataAsync(Guid id, CancellationToken ct = default)
    {
        return await GetByIdAsync(id, ct);
    }

    private static WaybillDto MapToDto(Waybill entity)
    {
        return new WaybillDto(
            entity.Id, entity.WaybillNumber, entity.TransferShipmentId,
            entity.TransferShipment?.ShipmentNumber,
            entity.WaybillDate, entity.WaybillType, entity.SourceName, entity.SourceAddress,
            entity.DestName, entity.DestAddress, entity.VehiclePlate, entity.DriverName, entity.DriverTC,
            entity.CarrierName, entity.Status, entity.TotalPackages, entity.TotalWeight, entity.Notes,
            entity.PrintedBy, entity.PrintedAt, entity.DeliveredAt, entity.ReceivedByName, entity.CreatedAt,
            entity.Lines.Select(l => new WaybillLineDto(
                l.Id, l.ProductId, l.ProductName, l.UnitName,
                l.Quantity, l.PackageCount, l.Notes)).ToList());
    }
}
