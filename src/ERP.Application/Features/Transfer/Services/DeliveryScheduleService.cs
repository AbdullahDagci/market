using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Transfer.Services;

public class DeliveryScheduleService(
    DbContext db,
    ICurrentUserService currentUser,
    ILogger<DeliveryScheduleService> logger) : IDeliveryScheduleService
{
    public async Task<List<ScheduleListResponse>> GetAllAsync(CancellationToken ct = default)
    {
        return await db.Set<DeliverySchedule>()
            .AsNoTracking()
            .OrderBy(x => x.StoreId).ThenBy(x => x.DayOfWeek)
            .Select(x => new ScheduleListResponse(
                x.Id,
                db.Set<Domain.Entities.Store>().Where(s => s.Id == x.StoreId).Select(s => s.Name).FirstOrDefault() ?? "",
                db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == x.WarehouseId).Select(w => w.Name).FirstOrDefault() ?? "",
                x.DayOfWeek,
                x.CutoffTime.ToString("HH:mm"),
                x.DeliveryTime.ToString("HH:mm"),
                x.IsActive))
            .ToListAsync(ct);
    }

    public async Task<List<ScheduleListResponse>> GetByStoreAsync(Guid storeId, CancellationToken ct = default)
    {
        return await db.Set<DeliverySchedule>()
            .AsNoTracking()
            .Where(x => x.StoreId == storeId)
            .OrderBy(x => x.DayOfWeek)
            .Select(x => new ScheduleListResponse(
                x.Id,
                db.Set<Domain.Entities.Store>().Where(s => s.Id == x.StoreId).Select(s => s.Name).FirstOrDefault() ?? "",
                db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == x.WarehouseId).Select(w => w.Name).FirstOrDefault() ?? "",
                x.DayOfWeek,
                x.CutoffTime.ToString("HH:mm"),
                x.DeliveryTime.ToString("HH:mm"),
                x.IsActive))
            .ToListAsync(ct);
    }

    public async Task<ScheduleResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<DeliverySchedule>()
            .AsNoTracking()
            .Include(x => x.Exceptions)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null) return null;

        var storeName = await db.Set<Domain.Entities.Store>().Where(s => s.Id == entity.StoreId).Select(s => s.Name).FirstOrDefaultAsync(ct) ?? "";
        var warehouseName = await db.Set<Domain.Entities.Warehouse>().Where(w => w.Id == entity.WarehouseId).Select(w => w.Name).FirstOrDefaultAsync(ct) ?? "";

        var exceptions = entity.Exceptions
            .OrderBy(e => e.ExceptionDate)
            .Select(e => new ScheduleExceptionResponse(
                e.Id, e.ExceptionDate, e.ExceptionType.ToString(), e.NewDeliveryDate, e.Reason))
            .ToList();

        return new ScheduleResponse(
            entity.Id, entity.StoreId, storeName, entity.WarehouseId, warehouseName,
            entity.DayOfWeek, entity.CutoffTime.ToString("HH:mm"), entity.DeliveryTime.ToString("HH:mm"),
            entity.IsActive, entity.Notes, exceptions);
    }

    public async Task<ScheduleResponse> CreateAsync(CreateScheduleRequest request, CancellationToken ct = default)
    {
        var cutoffTime = TimeOnly.Parse(request.CutoffTime);
        var deliveryTime = TimeOnly.Parse(request.DeliveryTime);

        var entity = new DeliverySchedule
        {
            StoreId = request.StoreId,
            WarehouseId = request.WarehouseId,
            DayOfWeek = request.DayOfWeek,
            CutoffTime = cutoffTime,
            DeliveryTime = deliveryTime,
            Notes = request.Notes
        };

        db.Set<DeliverySchedule>().Add(entity);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("DeliverySchedule created for store {StoreId}, {DayOfWeek}", request.StoreId, request.DayOfWeek);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task<ScheduleResponse> UpdateAsync(Guid id, UpdateScheduleRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<DeliverySchedule>().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Schedule not found");

        entity.CutoffTime = TimeOnly.Parse(request.CutoffTime);
        entity.DeliveryTime = TimeOnly.Parse(request.DeliveryTime);
        entity.IsActive = request.IsActive;
        entity.Notes = request.Notes;

        await db.SaveChangesAsync(ct);
        return (await GetByIdAsync(entity.Id, ct))!;
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Set<DeliverySchedule>().Include(x => x.Exceptions).FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Schedule not found");

        db.Set<DeliveryScheduleException>().RemoveRange(entity.Exceptions);
        db.Set<DeliverySchedule>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }

    public async Task<NextDeliveryResponse?> GetNextDeliveryAsync(Guid storeId, CancellationToken ct = default)
    {
        var schedules = await db.Set<DeliverySchedule>()
            .AsNoTracking()
            .Include(x => x.Exceptions)
            .Where(x => x.StoreId == storeId && x.IsActive)
            .ToListAsync(ct);

        if (schedules.Count == 0) return null;

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var now = TimeOnly.FromDateTime(DateTime.UtcNow);

        // Look ahead up to 14 days to find next valid delivery
        for (var offset = 0; offset < 14; offset++)
        {
            var checkDate = today.AddDays(offset);
            var dayOfWeek = checkDate.DayOfWeek;

            foreach (var schedule in schedules.Where(s => s.DayOfWeek == dayOfWeek))
            {
                // Check if this date is cancelled
                var exception = schedule.Exceptions.FirstOrDefault(e => e.ExceptionDate == checkDate);
                if (exception?.ExceptionType == DeliveryExceptionType.Cancelled)
                    continue;

                // If rescheduled, use new date
                if (exception?.ExceptionType == DeliveryExceptionType.Rescheduled && exception.NewDeliveryDate.HasValue)
                {
                    var cutoffDateTime = exception.NewDeliveryDate.Value.ToDateTime(schedule.CutoffTime);
                    return new NextDeliveryResponse(
                        schedule.Id, exception.NewDeliveryDate.Value,
                        schedule.DeliveryTime.ToString("HH:mm"),
                        cutoffDateTime, false);
                }

                // If today and past cutoff, skip
                if (offset == 0 && now > schedule.CutoffTime)
                    continue;

                var cutoff = checkDate.ToDateTime(schedule.CutoffTime);
                var isUrgent = offset == 0 && now > schedule.CutoffTime.AddHours(-2);

                return new NextDeliveryResponse(
                    schedule.Id, checkDate,
                    schedule.DeliveryTime.ToString("HH:mm"),
                    cutoff, isUrgent);
            }
        }

        return null;
    }

    public async Task<ScheduleExceptionResponse> AddExceptionAsync(Guid scheduleId, CreateScheduleExceptionRequest request, CancellationToken ct = default)
    {
        var schedule = await db.Set<DeliverySchedule>().FirstOrDefaultAsync(x => x.Id == scheduleId, ct)
            ?? throw new InvalidOperationException("Schedule not found");

        var exception = new DeliveryScheduleException
        {
            DeliveryScheduleId = scheduleId,
            ExceptionDate = request.ExceptionDate,
            ExceptionType = request.ExceptionType,
            NewDeliveryDate = request.NewDeliveryDate,
            Reason = request.Reason
        };

        db.Set<DeliveryScheduleException>().Add(exception);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("Exception added to schedule {ScheduleId} for date {Date}", scheduleId, request.ExceptionDate);

        return new ScheduleExceptionResponse(
            exception.Id, exception.ExceptionDate, exception.ExceptionType.ToString(),
            exception.NewDeliveryDate, exception.Reason);
    }

    public async Task RemoveExceptionAsync(Guid scheduleId, Guid exceptionId, CancellationToken ct = default)
    {
        var exception = await db.Set<DeliveryScheduleException>()
            .FirstOrDefaultAsync(x => x.Id == exceptionId && x.DeliveryScheduleId == scheduleId, ct)
            ?? throw new InvalidOperationException("Exception not found");

        db.Set<DeliveryScheduleException>().Remove(exception);
        await db.SaveChangesAsync(ct);
    }
}
