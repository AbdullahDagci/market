using ERP.Application.Common;
using ERP.Application.Features.Stores.DTOs;
using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Stores.Services;

public class StoreService(DbContext dbContext) : IStoreService
{
    private DbSet<Store> Stores => dbContext.Set<Store>();
    private DbSet<StoreCashRegister> Registers => dbContext.Set<StoreCashRegister>();
    private DbSet<StoreSection> Sections => dbContext.Set<StoreSection>();

    public async Task<StoreResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Stores
            .Include(s => s.CashRegisters)
            .Include(s => s.Sections)
            .FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new KeyNotFoundException($"Store with id '{id}' not found.");

        return MapToResponse(entity);
    }

    public async Task<PagedResult<StoreListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Stores.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(s => s.Name.ToLower().Contains(search) ||
                                     s.Code.ToLower().Contains(search));
        }

        query = request.SortBy?.ToLower() switch
        {
            "name" => request.SortDescending ? query.OrderByDescending(s => s.Name) : query.OrderBy(s => s.Name),
            "code" => request.SortDescending ? query.OrderByDescending(s => s.Code) : query.OrderBy(s => s.Code),
            _ => query.OrderByDescending(s => s.CreatedAt)
        };

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(s => new StoreListResponse(s.Id, s.Code, s.Name, s.City, s.Phone, s.IsActive))
            .ToListAsync(ct);

        return new PagedResult<StoreListResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<StoreResponse> CreateAsync(CreateStoreRequest request, CancellationToken ct = default)
    {
        if (await Stores.AnyAsync(s => s.Code == request.Code, ct))
            throw new InvalidOperationException($"Store with code '{request.Code}' already exists.");

        var entity = new Store
        {
            Code = request.Code,
            Name = request.Name,
            City = request.City,
            District = request.District,
            Address = request.Address,
            Phone = request.Phone
        };

        Stores.Add(entity);
        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task<StoreResponse> UpdateAsync(Guid id, UpdateStoreRequest request, CancellationToken ct = default)
    {
        var entity = await Stores
            .Include(s => s.CashRegisters)
            .Include(s => s.Sections)
            .FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new KeyNotFoundException($"Store with id '{id}' not found.");

        entity.Name = request.Name;
        entity.City = request.City;
        entity.District = request.District;
        entity.Address = request.Address;
        entity.Phone = request.Phone;
        entity.IsActive = request.IsActive;

        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Stores.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Store with id '{id}' not found.");

        Stores.Remove(entity);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<StoreCashRegisterResponse> AddCashRegisterAsync(Guid storeId, CreateStoreCashRegisterRequest request, CancellationToken ct = default)
    {
        if (!await Stores.AnyAsync(s => s.Id == storeId, ct))
            throw new KeyNotFoundException($"Store with id '{storeId}' not found.");

        var register = new StoreCashRegister
        {
            StoreId = storeId,
            RegisterNumber = request.RegisterNumber,
            Name = request.Name
        };

        Registers.Add(register);
        await dbContext.SaveChangesAsync(ct);
        return new StoreCashRegisterResponse(register.Id, register.RegisterNumber, register.Name, register.IsActive);
    }

    public async Task<StoreCashRegisterResponse> UpdateCashRegisterAsync(Guid storeId, Guid registerId, UpdateStoreCashRegisterRequest request, CancellationToken ct = default)
    {
        var register = await Registers.FirstOrDefaultAsync(r => r.Id == registerId && r.StoreId == storeId, ct)
            ?? throw new KeyNotFoundException($"Cash register with id '{registerId}' not found.");

        register.RegisterNumber = request.RegisterNumber;
        register.Name = request.Name;
        register.IsActive = request.IsActive;

        await dbContext.SaveChangesAsync(ct);
        return new StoreCashRegisterResponse(register.Id, register.RegisterNumber, register.Name, register.IsActive);
    }

    public async Task DeleteCashRegisterAsync(Guid storeId, Guid registerId, CancellationToken ct = default)
    {
        var register = await Registers.FirstOrDefaultAsync(r => r.Id == registerId && r.StoreId == storeId, ct)
            ?? throw new KeyNotFoundException($"Cash register with id '{registerId}' not found.");

        Registers.Remove(register);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<StoreSectionResponse> AddSectionAsync(Guid storeId, CreateStoreSectionRequest request, CancellationToken ct = default)
    {
        if (!await Stores.AnyAsync(s => s.Id == storeId, ct))
            throw new KeyNotFoundException($"Store with id '{storeId}' not found.");

        var section = new StoreSection
        {
            StoreId = storeId,
            Code = request.Code,
            Name = request.Name
        };

        Sections.Add(section);
        await dbContext.SaveChangesAsync(ct);
        return new StoreSectionResponse(section.Id, section.Code, section.Name);
    }

    public async Task<StoreSectionResponse> UpdateSectionAsync(Guid storeId, Guid sectionId, UpdateStoreSectionRequest request, CancellationToken ct = default)
    {
        var section = await Sections.FirstOrDefaultAsync(s => s.Id == sectionId && s.StoreId == storeId, ct)
            ?? throw new KeyNotFoundException($"Section with id '{sectionId}' not found.");

        section.Code = request.Code;
        section.Name = request.Name;

        await dbContext.SaveChangesAsync(ct);
        return new StoreSectionResponse(section.Id, section.Code, section.Name);
    }

    public async Task DeleteSectionAsync(Guid storeId, Guid sectionId, CancellationToken ct = default)
    {
        var section = await Sections.FirstOrDefaultAsync(s => s.Id == sectionId && s.StoreId == storeId, ct)
            ?? throw new KeyNotFoundException($"Section with id '{sectionId}' not found.");

        Sections.Remove(section);
        await dbContext.SaveChangesAsync(ct);
    }

    private static StoreResponse MapToResponse(Store s) => new(
        s.Id, s.Code, s.Name, s.City, s.District, s.Address, s.Phone, s.IsActive, s.CreatedAt,
        s.CashRegisters?.Select(r => new StoreCashRegisterResponse(r.Id, r.RegisterNumber, r.Name, r.IsActive)).ToList(),
        s.Sections?.Select(sec => new StoreSectionResponse(sec.Id, sec.Code, sec.Name)).ToList());
}
