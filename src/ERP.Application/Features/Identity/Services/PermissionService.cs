using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Domain.Identity;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Identity.Services;

public class PermissionService : IPermissionService
{
    private readonly AppDbContext _db;

    public PermissionService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<PermissionGroupDto>> GetGroupedAsync()
    {
        var permissions = await _db.Set<Permission>()
            .OrderBy(p => p.Module)
            .ThenBy(p => p.Code)
            .ToListAsync();

        return permissions
            .GroupBy(p => p.Module)
            .Select(g => new PermissionGroupDto
            {
                Module = g.Key,
                Permissions = g.Select(p => new PermissionDto
                {
                    Id = p.Id,
                    Code = p.Code,
                    Name = p.Name,
                    Module = p.Module,
                    Description = p.Description
                }).ToList()
            })
            .ToList();
    }
}
