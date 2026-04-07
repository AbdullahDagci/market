using ERP.Application.Common;
using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Domain.Identity;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Identity.Services;

public class DelegationService : IDelegationService
{
    private readonly AppDbContext _db;

    public DelegationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<PagedResult<DelegationListResponse>> GetPagedAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = _db.Set<UserDelegation>()
            .Include(d => d.DelegatorUser)
            .Include(d => d.DelegateUser)
            .Include(d => d.DelegationRoles)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLowerInvariant();
            query = query.Where(d =>
                d.DelegatorUser.FullName.ToLower().Contains(search) ||
                d.DelegateUser.FullName.ToLower().Contains(search) ||
                d.Reason.ToLower().Contains(search));
        }

        query = request.SortBy?.ToLowerInvariant() switch
        {
            "delegator" => request.SortDescending ? query.OrderByDescending(d => d.DelegatorUser.FullName) : query.OrderBy(d => d.DelegatorUser.FullName),
            "delegate" => request.SortDescending ? query.OrderByDescending(d => d.DelegateUser.FullName) : query.OrderBy(d => d.DelegateUser.FullName),
            "startdate" => request.SortDescending ? query.OrderByDescending(d => d.StartDate) : query.OrderBy(d => d.StartDate),
            "enddate" => request.SortDescending ? query.OrderByDescending(d => d.EndDate) : query.OrderBy(d => d.EndDate),
            "status" => request.SortDescending ? query.OrderByDescending(d => d.Status) : query.OrderBy(d => d.Status),
            _ => query.OrderByDescending(d => d.CreatedAt)
        };

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return new PagedResult<DelegationListResponse>
        {
            Items = items.Select(MapToListDto).ToList(),
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<DelegationResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var delegation = await GetFullQuery()
            .FirstOrDefaultAsync(d => d.Id == id, ct);

        return delegation is null ? null : MapToDto(delegation);
    }

    public async Task<List<DelegationResponse>> GetMyDelegationsAsync(Guid userId, CancellationToken ct = default)
    {
        var delegations = await GetFullQuery()
            .Where(d => d.DelegateUserId == userId)
            .OrderByDescending(d => d.CreatedAt)
            .ToListAsync(ct);

        return delegations.Select(MapToDto).ToList();
    }

    public async Task<List<DelegationResponse>> GetMyGivenAsync(Guid userId, CancellationToken ct = default)
    {
        var delegations = await GetFullQuery()
            .Where(d => d.DelegatorUserId == userId)
            .OrderByDescending(d => d.CreatedAt)
            .ToListAsync(ct);

        return delegations.Select(MapToDto).ToList();
    }

    public async Task<DelegationResponse> CreateAsync(CreateDelegationRequest request, Guid currentUserId, CancellationToken ct = default)
    {
        // Validate delegate user exists and is active
        var delegateUser = await _db.Set<User>()
            .FirstOrDefaultAsync(u => u.Id == request.DelegateUserId && u.IsActive, ct)
            ?? throw new InvalidOperationException("Delegate user not found or is inactive.");

        if (request.DelegateUserId == currentUserId)
            throw new InvalidOperationException("Cannot delegate to yourself.");

        // Validate delegator can only delegate their own roles
        var delegatorRoleIds = await _db.Set<UserRole>()
            .Where(ur => ur.UserId == currentUserId)
            .Select(ur => ur.RoleId)
            .ToListAsync(ct);

        var invalidRoles = request.RoleIds.Except(delegatorRoleIds).ToList();
        if (invalidRoles.Count > 0)
            throw new InvalidOperationException("You can only delegate roles that are assigned to you.");

        // Validate all requested roles exist
        var validRoles = await _db.Set<Role>()
            .Where(r => request.RoleIds.Contains(r.Id))
            .ToListAsync(ct);

        if (validRoles.Count != request.RoleIds.Count)
            throw new InvalidOperationException("One or more role IDs are invalid.");

        var delegation = new UserDelegation
        {
            DelegatorUserId = currentUserId,
            DelegateUserId = request.DelegateUserId,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Reason = request.Reason,
            Status = DelegationStatus.Active
        };

        foreach (var role in validRoles)
            delegation.DelegationRoles.Add(new UserDelegationRole { RoleId = role.Id });

        _db.Set<UserDelegation>().Add(delegation);
        await _db.SaveChangesAsync(ct);

        return (await GetByIdAsync(delegation.Id, ct))!;
    }

    public async Task RevokeAsync(Guid id, Guid currentUserId, CancellationToken ct = default)
    {
        var delegation = await _db.Set<UserDelegation>()
            .FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new KeyNotFoundException($"Delegation with id '{id}' not found.");

        if (delegation.Status != DelegationStatus.Active)
            throw new InvalidOperationException("Only active delegations can be revoked.");

        // Only the delegator or an admin can revoke
        var isAdmin = await _db.Set<UserRole>()
            .AnyAsync(ur => ur.UserId == currentUserId && ur.Role.Name == "Admin", ct);

        if (delegation.DelegatorUserId != currentUserId && !isAdmin)
            throw new UnauthorizedAccessException("Only the delegator or an admin can revoke a delegation.");

        delegation.Status = DelegationStatus.Revoked;
        delegation.RevokedAt = DateTime.UtcNow;
        delegation.RevokedBy = currentUserId.ToString();

        await _db.SaveChangesAsync(ct);
    }

    public async Task<List<Guid>> GetEffectiveRolesAsync(Guid userId, CancellationToken ct = default)
    {
        // User's own roles
        var ownRoleIds = await _db.Set<UserRole>()
            .Where(ur => ur.UserId == userId)
            .Select(ur => ur.RoleId)
            .ToListAsync(ct);

        // Active delegation roles where this user is the delegate
        var now = DateTime.UtcNow;
        var delegatedRoleIds = await _db.Set<UserDelegationRole>()
            .Where(dr => dr.UserDelegation.DelegateUserId == userId
                && dr.UserDelegation.Status == DelegationStatus.Active
                && dr.UserDelegation.StartDate <= now
                && dr.UserDelegation.EndDate > now)
            .Select(dr => dr.RoleId)
            .ToListAsync(ct);

        return ownRoleIds.Union(delegatedRoleIds).Distinct().ToList();
    }

    private IQueryable<UserDelegation> GetFullQuery()
    {
        return _db.Set<UserDelegation>()
            .Include(d => d.DelegatorUser)
            .Include(d => d.DelegateUser)
            .Include(d => d.DelegationRoles).ThenInclude(dr => dr.Role);
    }

    private static DelegationResponse MapToDto(UserDelegation delegation) => new(
        delegation.Id,
        delegation.DelegatorUserId,
        delegation.DelegatorUser.FullName,
        delegation.DelegateUserId,
        delegation.DelegateUser.FullName,
        delegation.StartDate,
        delegation.EndDate,
        delegation.Reason,
        delegation.Status.ToString(),
        delegation.DelegationRoles.Select(dr => new DelegationRoleResponse(dr.RoleId, dr.Role.Name)).ToList(),
        delegation.CreatedAt);

    private static DelegationListResponse MapToListDto(UserDelegation delegation) => new(
        delegation.Id,
        delegation.DelegatorUser.FullName,
        delegation.DelegateUser.FullName,
        delegation.StartDate,
        delegation.EndDate,
        delegation.Status.ToString(),
        delegation.DelegationRoles.Count);
}
