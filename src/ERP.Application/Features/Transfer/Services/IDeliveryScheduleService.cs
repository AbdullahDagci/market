using ERP.Application.Features.Transfer.DTOs;

namespace ERP.Application.Features.Transfer.Services;

public interface IDeliveryScheduleService
{
    Task<List<ScheduleListResponse>> GetAllAsync(CancellationToken ct = default);
    Task<List<ScheduleListResponse>> GetByStoreAsync(Guid storeId, CancellationToken ct = default);
    Task<ScheduleResponse?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<ScheduleResponse> CreateAsync(CreateScheduleRequest request, CancellationToken ct = default);
    Task<ScheduleResponse> UpdateAsync(Guid id, UpdateScheduleRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<NextDeliveryResponse?> GetNextDeliveryAsync(Guid storeId, CancellationToken ct = default);
    Task<ScheduleExceptionResponse> AddExceptionAsync(Guid scheduleId, CreateScheduleExceptionRequest request, CancellationToken ct = default);
    Task RemoveExceptionAsync(Guid scheduleId, Guid exceptionId, CancellationToken ct = default);
}
