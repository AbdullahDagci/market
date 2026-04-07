using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Domain.Identity;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Identity.Services;

public class RoleService : IRoleService
{
    private readonly AppDbContext _db;

    public RoleService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<RoleDto>> GetAllAsync()
    {
        var roles = await _db.Set<Role>()
            .Include(r => r.RolePermissions).ThenInclude(rp => rp.Permission)
            .OrderBy(r => r.Name)
            .ToListAsync();

        return roles.Select(MapToDto).ToList();
    }

    public async Task<RoleDto> GetByIdAsync(Guid id)
    {
        var role = await _db.Set<Role>()
            .Include(r => r.RolePermissions).ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(r => r.Id == id)
            ?? throw new KeyNotFoundException($"Role with id '{id}' not found.");

        return MapToDto(role);
    }

    public async Task<RoleDto> CreateAsync(CreateRoleRequest request)
    {
        var exists = await _db.Set<Role>().AnyAsync(r => r.Name == request.Name);
        if (exists)
            throw new InvalidOperationException($"Role '{request.Name}' already exists.");

        var role = new Role
        {
            Name = request.Name,
            Description = request.Description,
            IsSystem = false
        };

        if (request.PermissionIds.Count > 0)
        {
            var permissions = await _db.Set<Permission>()
                .Where(p => request.PermissionIds.Contains(p.Id))
                .ToListAsync();

            foreach (var permission in permissions)
                role.RolePermissions.Add(new RolePermission { Permission = permission });
        }

        _db.Set<Role>().Add(role);
        await _db.SaveChangesAsync();

        return await GetByIdAsync(role.Id);
    }

    public async Task<RoleDto> UpdateAsync(Guid id, UpdateRoleRequest request)
    {
        var role = await _db.Set<Role>().FindAsync(id)
            ?? throw new KeyNotFoundException($"Role with id '{id}' not found.");

        if (role.IsSystem)
            throw new InvalidOperationException("System roles cannot be modified.");

        var nameExists = await _db.Set<Role>().AnyAsync(r => r.Name == request.Name && r.Id != id);
        if (nameExists)
            throw new InvalidOperationException($"Role '{request.Name}' already exists.");

        role.Name = request.Name;
        role.Description = request.Description;
        await _db.SaveChangesAsync();

        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(Guid id)
    {
        var role = await _db.Set<Role>().FindAsync(id)
            ?? throw new KeyNotFoundException($"Role with id '{id}' not found.");

        if (role.IsSystem)
            throw new InvalidOperationException("System roles cannot be deleted.");

        _db.Set<Role>().Remove(role);
        await _db.SaveChangesAsync();
    }

    public async Task AssignPermissionsAsync(Guid roleId, AssignPermissionsRequest request)
    {
        var role = await _db.Set<Role>()
            .Include(r => r.RolePermissions)
            .FirstOrDefaultAsync(r => r.Id == roleId)
            ?? throw new KeyNotFoundException($"Role with id '{roleId}' not found.");

        role.RolePermissions.Clear();

        if (request.PermissionIds.Count > 0)
        {
            var permissions = await _db.Set<Permission>()
                .Where(p => request.PermissionIds.Contains(p.Id))
                .ToListAsync();

            foreach (var permission in permissions)
                role.RolePermissions.Add(new RolePermission { RoleId = roleId, PermissionId = permission.Id });
        }

        await _db.SaveChangesAsync();
    }

    private static RoleDto MapToDto(Role role) => new()
    {
        Id = role.Id,
        Name = role.Name,
        Description = role.Description,
        IsSystem = role.IsSystem,
        Permissions = role.RolePermissions.Select(rp => rp.Permission.Code).ToList()
    };
}
