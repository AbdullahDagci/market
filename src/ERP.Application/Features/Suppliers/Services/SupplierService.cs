using ERP.Application.Common;
using ERP.Application.Features.Suppliers.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Suppliers.Services;

public class SupplierService(DbContext dbContext) : ISupplierService
{
    private DbSet<Supplier> Suppliers => dbContext.Set<Supplier>();
    private DbSet<SupplierContact> Contacts => dbContext.Set<SupplierContact>();
    private DbSet<SupplierAddress> Addresses => dbContext.Set<SupplierAddress>();
    private DbSet<SupplierPaymentTerm> PaymentTerms => dbContext.Set<SupplierPaymentTerm>();

    public async Task<SupplierResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Suppliers
            .Include(s => s.Contacts)
            .Include(s => s.Addresses)
            .Include(s => s.PaymentTerms)
            .FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new KeyNotFoundException($"Supplier with id '{id}' not found.");

        return MapToResponse(entity);
    }

    public async Task<PagedResult<SupplierListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Suppliers.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(s => s.Name.ToLower().Contains(search) ||
                                     s.Code.ToLower().Contains(search) ||
                                     (s.TaxNumber != null && s.TaxNumber.Contains(search)));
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
            .Select(s => new SupplierListResponse(s.Id, s.Code, s.Name, s.TaxNumber, s.IsActive))
            .ToListAsync(ct);

        return new PagedResult<SupplierListResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<SupplierResponse> CreateAsync(CreateSupplierRequest request, CancellationToken ct = default)
    {
        if (await Suppliers.AnyAsync(s => s.Code == request.Code, ct))
            throw new InvalidOperationException($"Supplier with code '{request.Code}' already exists.");

        var entity = new Supplier
        {
            Code = request.Code,
            Name = request.Name,
            TaxNumber = request.TaxNumber,
            TaxOffice = request.TaxOffice
        };

        Suppliers.Add(entity);
        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task<SupplierResponse> UpdateAsync(Guid id, UpdateSupplierRequest request, CancellationToken ct = default)
    {
        var entity = await Suppliers
            .Include(s => s.Contacts)
            .Include(s => s.Addresses)
            .Include(s => s.PaymentTerms)
            .FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new KeyNotFoundException($"Supplier with id '{id}' not found.");

        entity.Name = request.Name;
        entity.TaxNumber = request.TaxNumber;
        entity.TaxOffice = request.TaxOffice;
        entity.IsActive = request.IsActive;

        await dbContext.SaveChangesAsync(ct);
        return MapToResponse(entity);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Suppliers.FindAsync([id], ct)
            ?? throw new KeyNotFoundException($"Supplier with id '{id}' not found.");

        entity.IsDeleted = true;
        entity.DeletedAt = DateTime.UtcNow;
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<SupplierContactResponse> AddContactAsync(Guid supplierId, CreateSupplierContactRequest request, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        if (request.IsPrimary)
            await Contacts.Where(c => c.SupplierId == supplierId && c.IsPrimary)
                .ExecuteUpdateAsync(s => s.SetProperty(c => c.IsPrimary, false), ct);

        var contact = new SupplierContact
        {
            SupplierId = supplierId,
            Name = request.Name,
            Phone = request.Phone,
            Email = request.Email,
            IsPrimary = request.IsPrimary
        };

        Contacts.Add(contact);
        await dbContext.SaveChangesAsync(ct);
        return new SupplierContactResponse(contact.Id, contact.Name, contact.Phone, contact.Email, contact.IsPrimary);
    }

    public async Task<SupplierContactResponse> UpdateContactAsync(Guid supplierId, Guid contactId, UpdateSupplierContactRequest request, CancellationToken ct = default)
    {
        var contact = await Contacts.FirstOrDefaultAsync(c => c.Id == contactId && c.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Contact with id '{contactId}' not found.");

        if (request.IsPrimary && !contact.IsPrimary)
            await Contacts.Where(c => c.SupplierId == supplierId && c.IsPrimary)
                .ExecuteUpdateAsync(s => s.SetProperty(c => c.IsPrimary, false), ct);

        contact.Name = request.Name;
        contact.Phone = request.Phone;
        contact.Email = request.Email;
        contact.IsPrimary = request.IsPrimary;

        await dbContext.SaveChangesAsync(ct);
        return new SupplierContactResponse(contact.Id, contact.Name, contact.Phone, contact.Email, contact.IsPrimary);
    }

    public async Task DeleteContactAsync(Guid supplierId, Guid contactId, CancellationToken ct = default)
    {
        var contact = await Contacts.FirstOrDefaultAsync(c => c.Id == contactId && c.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Contact with id '{contactId}' not found.");

        Contacts.Remove(contact);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<SupplierAddressResponse> AddAddressAsync(Guid supplierId, CreateSupplierAddressRequest request, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        var address = new SupplierAddress
        {
            SupplierId = supplierId,
            Title = request.Title,
            AddressLine = request.AddressLine,
            City = request.City,
            District = request.District
        };

        Addresses.Add(address);
        await dbContext.SaveChangesAsync(ct);
        return new SupplierAddressResponse(address.Id, address.Title, address.AddressLine, address.City, address.District);
    }

    public async Task<SupplierAddressResponse> UpdateAddressAsync(Guid supplierId, Guid addressId, UpdateSupplierAddressRequest request, CancellationToken ct = default)
    {
        var address = await Addresses.FirstOrDefaultAsync(a => a.Id == addressId && a.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Address with id '{addressId}' not found.");

        address.Title = request.Title;
        address.AddressLine = request.AddressLine;
        address.City = request.City;
        address.District = request.District;

        await dbContext.SaveChangesAsync(ct);
        return new SupplierAddressResponse(address.Id, address.Title, address.AddressLine, address.City, address.District);
    }

    public async Task DeleteAddressAsync(Guid supplierId, Guid addressId, CancellationToken ct = default)
    {
        var address = await Addresses.FirstOrDefaultAsync(a => a.Id == addressId && a.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Address with id '{addressId}' not found.");

        Addresses.Remove(address);
        await dbContext.SaveChangesAsync(ct);
    }

    public async Task<SupplierPaymentTermResponse> AddPaymentTermAsync(Guid supplierId, CreateSupplierPaymentTermRequest request, CancellationToken ct = default)
    {
        if (!await Suppliers.AnyAsync(s => s.Id == supplierId, ct))
            throw new KeyNotFoundException($"Supplier with id '{supplierId}' not found.");

        var term = new SupplierPaymentTerm
        {
            SupplierId = supplierId,
            DayCount = request.DayCount,
            Description = request.Description
        };

        PaymentTerms.Add(term);
        await dbContext.SaveChangesAsync(ct);
        return new SupplierPaymentTermResponse(term.Id, term.DayCount, term.Description);
    }

    public async Task<SupplierPaymentTermResponse> UpdatePaymentTermAsync(Guid supplierId, Guid termId, UpdateSupplierPaymentTermRequest request, CancellationToken ct = default)
    {
        var term = await PaymentTerms.FirstOrDefaultAsync(t => t.Id == termId && t.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Payment term with id '{termId}' not found.");

        term.DayCount = request.DayCount;
        term.Description = request.Description;

        await dbContext.SaveChangesAsync(ct);
        return new SupplierPaymentTermResponse(term.Id, term.DayCount, term.Description);
    }

    public async Task DeletePaymentTermAsync(Guid supplierId, Guid termId, CancellationToken ct = default)
    {
        var term = await PaymentTerms.FirstOrDefaultAsync(t => t.Id == termId && t.SupplierId == supplierId, ct)
            ?? throw new KeyNotFoundException($"Payment term with id '{termId}' not found.");

        PaymentTerms.Remove(term);
        await dbContext.SaveChangesAsync(ct);
    }

    private static SupplierResponse MapToResponse(Supplier s) => new(
        s.Id, s.Code, s.Name, s.TaxNumber, s.TaxOffice, s.IsActive, s.CreatedAt,
        s.Contacts?.Select(c => new SupplierContactResponse(c.Id, c.Name, c.Phone, c.Email, c.IsPrimary)).ToList(),
        s.Addresses?.Select(a => new SupplierAddressResponse(a.Id, a.Title, a.AddressLine, a.City, a.District)).ToList(),
        s.PaymentTerms?.Select(t => new SupplierPaymentTermResponse(t.Id, t.DayCount, t.Description)).ToList());
}
