using ERP.Application.Common;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Domain.Features.SystemAudit.Enums;

namespace ERP.Application.Features.SystemAudit.Services;

public interface IAuditLogService
{
    Task<PagedResult<AuditLogDto>> GetPagedAsync(AuditLogFilterRequest filter, CancellationToken ct = default);
    Task CreateAsync(string entityName, string entityId, AuditAction action, string? oldValues, string? newValues, string? userId, string? userName, string? ipAddress, CancellationToken ct = default);
}
