using ERP.Application.Common;
using ERP.Application.Features.Stores.DTOs;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Stores.Services;

public class OkcDeviceService(DbContext dbContext) : IOkcDeviceService
{
    private DbSet<OkcDevice> Devices => dbContext.Set<OkcDevice>();
    private DbSet<ZReport> ZReports => dbContext.Set<ZReport>();

    public async Task<OkcDeviceResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Devices
            .Include(d => d.Store)
            .Include(d => d.CashRegister)
            .FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new KeyNotFoundException($"OKC device with id '{id}' not found.");

        return MapToResponse(entity);
    }

    public async Task<PagedResult<OkcDeviceListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Devices.AsNoTracking().Include(d => d.Store).AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(d => d.SerialNumber.ToLower().Contains(search) ||
                                     d.Brand.ToLower().Contains(search) ||
                                     d.Store.Name.ToLower().Contains(search));
        }

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(d => d.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(d => new OkcDeviceListResponse(d.Id, d.Store.Name, d.Brand, d.Model, d.SerialNumber, d.Status))
            .ToListAsync(ct);

        return new PagedResult<OkcDeviceListResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<OkcDeviceResponse> CreateAsync(CreateOkcDeviceRequest request, CancellationToken ct = default)
    {
        if (!await dbContext.Set<Store>().AnyAsync(s => s.Id == request.StoreId, ct))
            throw new KeyNotFoundException($"Store with id '{request.StoreId}' not found.");

        if (await Devices.AnyAsync(d => d.SerialNumber == request.SerialNumber, ct))
            throw new InvalidOperationException($"OKC device with serial number '{request.SerialNumber}' already exists.");

        var entity = new OkcDevice
        {
            StoreId = request.StoreId,
            CashRegisterId = request.CashRegisterId,
            Brand = request.Brand,
            Model = request.Model,
            SerialNumber = request.SerialNumber,
            ConnectionType = request.ConnectionType,
            IpAddress = request.IpAddress,
            Port = request.Port
        };

        Devices.Add(entity);
        await dbContext.SaveChangesAsync(ct);
        return await GetByIdAsync(entity.Id, ct);
    }

    public async Task<OkcDeviceResponse> UpdateAsync(Guid id, UpdateOkcDeviceRequest request, CancellationToken ct = default)
    {
        var entity = await Devices
            .Include(d => d.Store)
            .Include(d => d.CashRegister)
            .FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new KeyNotFoundException($"OKC device with id '{id}' not found.");

        entity.CashRegisterId = request.CashRegisterId;
        entity.Brand = request.Brand;
        entity.Model = request.Model;
        entity.SerialNumber = request.SerialNumber;
        entity.ConnectionType = request.ConnectionType;
        entity.IpAddress = request.IpAddress;
        entity.Port = request.Port;

        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Devices.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"OKC device with id '{id}' not found.");

        Devices.Remove(entity);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<OkcDeviceResponse> ChangeStatusAsync(Guid id, OkcDeviceStatus status, CancellationToken ct = default)
    {
        var entity = await Devices
            .Include(d => d.Store)
            .Include(d => d.CashRegister)
            .FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new KeyNotFoundException($"OKC device with id '{id}' not found.");

        entity.Status = status;
        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task<ZReportResponse> AddZReportAsync(Guid deviceId, CreateZReportRequest request, CancellationToken ct = default)
    {
        if (!await Devices.AnyAsync(d => d.Id == deviceId, ct))
            throw new KeyNotFoundException($"OKC device with id '{deviceId}' not found.");

        var report = new ZReport
        {
            OkcDeviceId = deviceId,
            ReportNumber = request.ReportNumber,
            ReportDate = request.ReportDate,
            TotalSales = request.TotalSales,
            TotalReturns = request.TotalReturns,
            TotalVat = request.TotalVat,
            CashTotal = request.CashTotal,
            CardTotal = request.CardTotal
        };

        ZReports.Add(report);
        await dbContext.SaveChangesAsync(ct);
        return new ZReportResponse(report.Id, report.OkcDeviceId, report.ReportNumber, report.ReportDate,
            report.TotalSales, report.TotalReturns, report.TotalVat, report.CashTotal, report.CardTotal);
    }

    public async Task<List<ZReportResponse>> GetZReportsAsync(Guid deviceId, CancellationToken ct = default)
    {
        return await ZReports
            .Where(r => r.OkcDeviceId == deviceId)
            .OrderByDescending(r => r.ReportDate)
            .Select(r => new ZReportResponse(r.Id, r.OkcDeviceId, r.ReportNumber, r.ReportDate,
                r.TotalSales, r.TotalReturns, r.TotalVat, r.CashTotal, r.CardTotal))
            .ToListAsync(ct);
    }

    private static OkcDeviceResponse MapToResponse(OkcDevice d) => new(
        d.Id, d.StoreId, d.Store?.Name, d.CashRegisterId, d.CashRegister?.RegisterNumber,
        d.Brand, d.Model, d.SerialNumber, d.ConnectionType, d.IpAddress, d.Port, d.Status);
}
