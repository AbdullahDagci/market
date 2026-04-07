using ERP.Application.Common;
using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Domain.Identity;
using ERP.Persistence;
using ERP.Shared.Helpers;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Identity.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _db;

    public UserService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<PagedResult<UserDto>> GetPagedAsync(PagedRequest request)
    {
        var query = _db.Set<User>()
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.UserStoreScopes)
            .Include(u => u.UserWarehouseScopes)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLowerInvariant();
            query = query.Where(u =>
                u.Email.ToLower().Contains(search) ||
                u.FullName.ToLower().Contains(search));
        }

        query = request.SortBy?.ToLowerInvariant() switch
        {
            "email" => request.SortDescending ? query.OrderByDescending(u => u.Email) : query.OrderBy(u => u.Email),
            "fullname" => request.SortDescending ? query.OrderByDescending(u => u.FullName) : query.OrderBy(u => u.FullName),
            "createdat" => request.SortDescending ? query.OrderByDescending(u => u.CreatedAt) : query.OrderBy(u => u.CreatedAt),
            _ => query.OrderByDescending(u => u.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PagedResult<UserDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<UserDto> GetByIdAsync(Guid id)
    {
        var user = await _db.Set<User>()
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.UserStoreScopes)
            .Include(u => u.UserWarehouseScopes)
            .FirstOrDefaultAsync(u => u.Id == id)
            ?? throw new KeyNotFoundException($"User with id '{id}' not found.");

        return MapToDto(user);
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request)
    {
        var emailLower = request.Email.ToLowerInvariant();
        var exists = await _db.Set<User>().AnyAsync(u => u.Email == emailLower);
        if (exists)
            throw new InvalidOperationException($"Email '{request.Email}' is already in use.");

        var user = new User
        {
            Email = emailLower,
            PasswordHash = PasswordHasher.Hash(request.Password),
            FullName = request.FullName,
            Phone = request.Phone,
            IsActive = true
        };

        if (request.RoleIds.Count > 0)
        {
            var roles = await _db.Set<Role>()
                .Where(r => request.RoleIds.Contains(r.Id))
                .ToListAsync();

            foreach (var role in roles)
                user.UserRoles.Add(new UserRole { Role = role });
        }

        _db.Set<User>().Add(user);
        await _db.SaveChangesAsync();

        return await GetByIdAsync(user.Id);
    }

    public async Task<UserDto> UpdateAsync(Guid id, UpdateUserRequest request)
    {
        var user = await _db.Set<User>()
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.Id == id)
            ?? throw new KeyNotFoundException($"User with id '{id}' not found.");

        user.FullName = request.FullName;
        user.Phone = request.Phone;

        // Update roles
        user.UserRoles.Clear();
        if (request.RoleIds.Count > 0)
        {
            var roles = await _db.Set<Role>()
                .Where(r => request.RoleIds.Contains(r.Id))
                .ToListAsync();

            foreach (var role in roles)
                user.UserRoles.Add(new UserRole { UserId = id, RoleId = role.Id });
        }

        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(Guid id)
    {
        var user = await _db.Set<User>().FindAsync(id)
            ?? throw new KeyNotFoundException($"User with id '{id}' not found.");

        _db.Set<User>().Remove(user); // Soft delete via interceptor
        await _db.SaveChangesAsync();
    }

    public async Task ActivateAsync(Guid id)
    {
        var user = await _db.Set<User>().FindAsync(id)
            ?? throw new KeyNotFoundException($"User with id '{id}' not found.");

        user.IsActive = true;
        await _db.SaveChangesAsync();
    }

    public async Task DeactivateAsync(Guid id)
    {
        var user = await _db.Set<User>().FindAsync(id)
            ?? throw new KeyNotFoundException($"User with id '{id}' not found.");

        user.IsActive = false;

        // Revoke all active refresh tokens
        var tokens = await _db.Set<RefreshToken>()
            .Where(rt => rt.UserId == id && rt.RevokedAt == null)
            .ToListAsync();

        foreach (var token in tokens)
            token.RevokedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    public async Task UpdateScopesAsync(Guid id, UpdateScopesRequest request)
    {
        var user = await _db.Set<User>()
            .Include(u => u.UserStoreScopes)
            .Include(u => u.UserWarehouseScopes)
            .FirstOrDefaultAsync(u => u.Id == id)
            ?? throw new KeyNotFoundException($"User with id '{id}' not found.");

        // Replace store scopes
        user.UserStoreScopes.Clear();
        foreach (var storeId in request.StoreIds)
            user.UserStoreScopes.Add(new UserStoreScope { UserId = id, StoreId = storeId });

        // Replace warehouse scopes
        user.UserWarehouseScopes.Clear();
        foreach (var warehouseId in request.WarehouseIds)
            user.UserWarehouseScopes.Add(new UserWarehouseScope { UserId = id, WarehouseId = warehouseId });

        await _db.SaveChangesAsync();
    }

    private static UserDto MapToDto(User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        FullName = user.FullName,
        Phone = user.Phone,
        IsActive = user.IsActive,
        LastLoginAt = user.LastLoginAt,
        CreatedAt = user.CreatedAt,
        Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList(),
        StoreScopes = user.UserStoreScopes.Select(s => s.StoreId).ToList(),
        WarehouseScopes = user.UserWarehouseScopes.Select(s => s.WarehouseId).ToList()
    };
}
