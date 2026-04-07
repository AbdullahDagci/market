using ERP.Application.Features.SystemAudit.DTOs;

namespace ERP.Application.Features.SystemAudit.Services;

public interface ISystemSettingService
{
    Task<List<SystemSettingDto>> GetAllAsync(CancellationToken ct = default);
    Task<SystemSettingDto?> GetByKeyAsync(string key, CancellationToken ct = default);
    Task<List<SystemSettingDto>> GetByCategoryAsync(string category, CancellationToken ct = default);
    Task<SystemSettingDto> CreateAsync(CreateSystemSettingRequest request, CancellationToken ct = default);
    Task<SystemSettingDto> UpdateAsync(string key, UpdateSystemSettingRequest request, CancellationToken ct = default);
    Task DeleteAsync(string key, CancellationToken ct = default);
}
