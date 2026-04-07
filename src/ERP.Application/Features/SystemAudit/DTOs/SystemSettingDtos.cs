namespace ERP.Application.Features.SystemAudit.DTOs;

public record SystemSettingDto(Guid Id, string Key, string Value, string? Category, string? Description, string? DataType);
public record CreateSystemSettingRequest(string Key, string Value, string? Category, string? Description, string? DataType);
public record UpdateSystemSettingRequest(string Value, string? Description);
