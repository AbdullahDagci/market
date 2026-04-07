using ERP.Domain.Features.Transfer.Entities;

namespace ERP.Application.Features.Transfer.DTOs;

// ── Delivery Schedule ──

public record ScheduleResponse(
    Guid Id,
    Guid StoreId,
    string StoreName,
    Guid WarehouseId,
    string WarehouseName,
    DayOfWeek DayOfWeek,
    string CutoffTime,
    string DeliveryTime,
    bool IsActive,
    string? Notes,
    List<ScheduleExceptionResponse>? Exceptions);

public record ScheduleListResponse(
    Guid Id,
    string StoreName,
    string WarehouseName,
    DayOfWeek DayOfWeek,
    string CutoffTime,
    string DeliveryTime,
    bool IsActive);

public record ScheduleExceptionResponse(
    Guid Id,
    DateOnly ExceptionDate,
    string ExceptionType,
    DateOnly? NewDeliveryDate,
    string Reason);

public class CreateScheduleRequest
{
    public Guid StoreId { get; set; }
    public Guid WarehouseId { get; set; }
    public DayOfWeek DayOfWeek { get; set; }
    public string CutoffTime { get; set; } = string.Empty;
    public string DeliveryTime { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class UpdateScheduleRequest
{
    public string CutoffTime { get; set; } = string.Empty;
    public string DeliveryTime { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public string? Notes { get; set; }
}

public class CreateScheduleExceptionRequest
{
    public DateOnly ExceptionDate { get; set; }
    public DeliveryExceptionType ExceptionType { get; set; }
    public DateOnly? NewDeliveryDate { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public record NextDeliveryResponse(
    Guid ScheduleId,
    DateOnly NextDeliveryDate,
    string DeliveryTime,
    DateTime CutoffDateTime,
    bool IsUrgentAvailable);
