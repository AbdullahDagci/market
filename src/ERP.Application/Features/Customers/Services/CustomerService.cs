using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Customers.Services;

public class CustomerService(DbContext dbContext) : ICustomerService
{
    private DbSet<Customer> Customers => dbContext.Set<Customer>();
    private DbSet<CustomerAddress> Addresses => dbContext.Set<CustomerAddress>();

    public async Task<CustomerResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Customers
            .Include(c => c.Addresses)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new KeyNotFoundException($"Customer with id '{id}' not found.");

        return MapToResponse(entity);
    }

    public async Task<PagedResult<CustomerListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Customers.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(c => c.Name.ToLower().Contains(search) ||
                                     c.Code.ToLower().Contains(search) ||
                                     (c.Phone != null && c.Phone.Contains(search)));
        }

        query = request.SortBy?.ToLower() switch
        {
            "name" => request.SortDescending ? query.OrderByDescending(c => c.Name) : query.OrderBy(c => c.Name),
            "code" => request.SortDescending ? query.OrderByDescending(c => c.Code) : query.OrderBy(c => c.Code),
            _ => query.OrderByDescending(c => c.CreatedAt)
        };

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new CustomerListResponse(c.Id, c.Code, c.Name, c.CustomerType, c.Phone, c.Email, c.IsActive))
            .ToListAsync(ct);

        return new PagedResult<CustomerListResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<CustomerResponse> CreateAsync(CreateCustomerRequest request, CancellationToken ct = default)
    {
        if (await Customers.AnyAsync(c => c.Code == request.Code, ct))
            throw new InvalidOperationException($"Customer with code '{request.Code}' already exists.");

        var entity = new Customer
        {
            Code = request.Code,
            Name = request.Name,
            CustomerType = request.CustomerType,
            Phone = request.Phone,
            Email = request.Email,
            TaxNumber = request.TaxNumber,
            TaxOffice = request.TaxOffice,
            Notes = request.Notes
        };

        Customers.Add(entity);
        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task<CustomerResponse> UpdateAsync(Guid id, UpdateCustomerRequest request, CancellationToken ct = default)
    {
        var entity = await Customers.Include(c => c.Addresses)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new KeyNotFoundException($"Customer with id '{id}' not found.");

        entity.Name = request.Name;
        entity.CustomerType = request.CustomerType;
        entity.Phone = request.Phone;
        entity.Email = request.Email;
        entity.TaxNumber = request.TaxNumber;
        entity.TaxOffice = request.TaxOffice;
        entity.Notes = request.Notes;
        entity.IsActive = request.IsActive;

        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Customers.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Customer with id '{id}' not found.");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<CustomerAddressResponse> AddAddressAsync(Guid customerId, CreateCustomerAddressRequest request, CancellationToken ct = default)
    {
        if (!await Customers.AnyAsync(c => c.Id == customerId, ct))
            throw new KeyNotFoundException($"Customer with id '{customerId}' not found.");

        if (request.IsDefault)
            await ClearDefaultAddress(customerId, ct);

        var address = new CustomerAddress
        {
            CustomerId = customerId,
            Title = request.Title,
            AddressLine = request.AddressLine,
            City = request.City,
            District = request.District,
            PostalCode = request.PostalCode,
            IsDefault = request.IsDefault
        };

        Addresses.Add(address);
        await dbContext.SaveChangesAsync(ct);
        return MapAddressToResponse(address);
    }

    public async Task<CustomerAddressResponse> UpdateAddressAsync(Guid customerId, Guid addressId, UpdateCustomerAddressRequest request, CancellationToken ct = default)
    {
        var address = await Addresses.FirstOrDefaultAsync(a => a.Id == addressId && a.CustomerId == customerId, ct)
            ?? throw new KeyNotFoundException($"Address with id '{addressId}' not found.");

        if (request.IsDefault && !address.IsDefault)
            await ClearDefaultAddress(customerId, ct);

        address.Title = request.Title;
        address.AddressLine = request.AddressLine;
        address.City = request.City;
        address.District = request.District;
        address.PostalCode = request.PostalCode;
        address.IsDefault = request.IsDefault;

        await dbContext.SaveChangesAsync(ct);
        return MapAddressToResponse(address);
    }

    public async Task DeleteAddressAsync(Guid customerId, Guid addressId, CancellationToken ct = default)
    {
        var address = await Addresses.FirstOrDefaultAsync(a => a.Id == addressId && a.CustomerId == customerId, ct)
            ?? throw new KeyNotFoundException($"Address with id '{addressId}' not found.");

        Addresses.Remove(address);
        await dbContext.SaveChangesAsync(ct);
    }

    private async Task ClearDefaultAddress(Guid customerId, CancellationToken ct)
    {
        await Addresses
            .Where(a => a.CustomerId == customerId && a.IsDefault)
            .ExecuteUpdateAsync(s => s.SetProperty(a => a.IsDefault, false), ct);
    }

    private static CustomerResponse MapToResponse(Customer c) => new(
        c.Id, c.Code, c.Name, c.CustomerType, c.Phone, c.Email,
        c.TaxNumber, c.TaxOffice, c.Notes, c.IsActive, c.CreatedAt,
        c.Addresses?.Select(MapAddressToResponse).ToList());

    private static CustomerAddressResponse MapAddressToResponse(CustomerAddress a) => new(
        a.Id, a.Title, a.AddressLine, a.City, a.District, a.PostalCode, a.IsDefault);
}
