using ERP.Application.Features.SystemAudit.DTOs;

namespace ERP.Application.Features.SystemAudit.Services;

public interface IBackgroundJobService
{
    Task<List<BackgroundJobInfoDto>> GetAllAsync(CancellationToken ct = default);
    Task<BackgroundJobInfoDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<BackgroundJobInfoDto> UpdateAsync(Guid id, UpdateBackgroundJobRequest request, CancellationToken ct = default);
    Task TriggerAsync(Guid id, CancellationToken ct = default);
    Task UpdateStatusAsync(Guid id, Domain.Features.SystemAudit.Enums.JobStatus status, string? error = null, CancellationToken ct = default);
}
