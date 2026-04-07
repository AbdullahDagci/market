using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Domain.Features.SystemAudit.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.SystemAudit.Services;

public class SystemSettingService(DbContext db) : ISystemSettingService
{
    public async Task<List<SystemSettingDto>> GetAllAsync(CancellationToken ct = default)
    {
        return await db.Set<SystemSetting>()
            .OrderBy(x => x.Category).ThenBy(x => x.Key)
            .Select(x => new SystemSettingDto(x.Id, x.Key, x.Value, x.Category, x.Description, x.DataType))
            .ToListAsync(ct);
    }

    public async Task<SystemSettingDto?> GetByKeyAsync(string key, CancellationToken ct = default)
    {
        return await db.Set<SystemSetting>()
            .Where(x => x.Key == key)
            .Select(x => new SystemSettingDto(x.Id, x.Key, x.Value, x.Category, x.Description, x.DataType))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<List<SystemSettingDto>> GetByCategoryAsync(string category, CancellationToken ct = default)
    {
        return await db.Set<SystemSetting>()
            .Where(x => x.Category == category)
            .OrderBy(x => x.Key)
            .Select(x => new SystemSettingDto(x.Id, x.Key, x.Value, x.Category, x.Description, x.DataType))
            .ToListAsync(ct);
    }

    public async Task<SystemSettingDto> CreateAsync(CreateSystemSettingRequest request, CancellationToken ct = default)
    {
        var exists = await db.Set<SystemSetting>().AnyAsync(x => x.Key == request.Key, ct);
        if (exists) throw new InvalidOperationException($"Setting key '{request.Key}' already exists");

        var entity = new SystemSetting
        {
            Key = request.Key,
            Value = request.Value,
            Category = request.Category,
            Description = request.Description,
            DataType = request.DataType ?? "string"
        };
        db.Set<SystemSetting>().Add(entity);
        await db.SaveChangesAsync(ct);
        return new SystemSettingDto(entity.Id, entity.Key, entity.Value, entity.Category, entity.Description, entity.DataType);
    }

    public async Task<SystemSettingDto> UpdateAsync(string key, UpdateSystemSettingRequest request, CancellationToken ct = default)
    {
        var entity = await db.Set<SystemSetting>().FirstOrDefaultAsync(x => x.Key == key, ct)
            ?? throw new KeyNotFoundException($"Setting '{key}' not found");
        entity.Value = request.Value;
        if (request.Description is not null) entity.Description = request.Description;
        await db.SaveChangesAsync(ct);
        return new SystemSettingDto(entity.Id, entity.Key, entity.Value, entity.Category, entity.Description, entity.DataType);
    }

    public async Task DeleteAsync(string key, CancellationToken ct = default)
    {
        var entity = await db.Set<SystemSetting>().FirstOrDefaultAsync(x => x.Key == key, ct)
            ?? throw new KeyNotFoundException($"Setting '{key}' not found");
        db.Set<SystemSetting>().Remove(entity);
        await db.SaveChangesAsync(ct);
    }
}
