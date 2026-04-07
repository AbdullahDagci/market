using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Domain.Entities;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Procurement.Services;

public class ContractService(DbContext db, ILogger<ContractService> logger) : IContractService
{
    public async Task<PagedResult<PurchaseContractDto>> GetPagedAsync(PurchaseContractFilterRequest filter, CancellationToken ct)
    {
        var query = db.Set<PurchaseContract>().AsNoTracking()
            .Include(x => x.Supplier)
            .Where(x => !x.IsDeleted);

        if (filter.Status.HasValue)
            query = query.Where(x => x.Status == filter.Status.Value);
        if (filter.SupplierId.HasValue)
            query = query.Where(x => x.SupplierId == filter.SupplierId.Value);
        if (!string.IsNullOrWhiteSpace(filter.Search))
            query = query.Where(x => x.ContractNumber.Contains(filter.Search) || (x.Title != null && x.Title.Contains(filter.Search)));

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new PurchaseContractDto(
                x.Id, x.ContractNumber, x.SupplierId, x.Supplier.Name, x.Title,
                x.StartDate, x.EndDate, x.Status, x.PaymentTermDays, x.Notes,
                x.SignedBy, x.SignedAt, x.AutoRenew, x.RenewalTermMonths, x.CreatedAt, null))
            .ToListAsync(ct);

        return new PagedResult<PurchaseContractDto>
        {
            Items = items, TotalCount = totalCount,
            PageNumber = filter.PageNumber, PageSize = filter.PageSize
        };
    }

    public async Task<PurchaseContractDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var contract = await db.Set<PurchaseContract>().AsNoTracking()
            .Include(x => x.Supplier)
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        return contract is null ? null : MapToDto(contract);
    }

    public async Task<PurchaseContractDto> CreateAsync(CreatePurchaseContractRequest request, CancellationToken ct)
    {
        var number = await GenerateNumberAsync(ct);

        var contract = new PurchaseContract
        {
            ContractNumber = number,
            SupplierId = request.SupplierId,
            Title = request.Title,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            PaymentTermDays = request.PaymentTermDays,
            Notes = request.Notes,
            AutoRenew = request.AutoRenew,
            RenewalTermMonths = request.RenewalTermMonths
        };

        foreach (var line in request.Lines)
        {
            contract.Lines.Add(new PurchaseContractLine
            {
                PurchaseContractId = contract.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                AgreedPrice = line.AgreedPrice,
                MinQuantity = line.MinQuantity,
                MaxQuantity = line.MaxQuantity,
                Notes = line.Notes
            });
        }

        db.Set<PurchaseContract>().Add(contract);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("Contract {Number} created", contract.ContractNumber);

        contract.Supplier = await db.Set<Supplier>().FindAsync([contract.SupplierId], ct) ?? new Supplier();
        return MapToDto(contract);
    }

    public async Task<PurchaseContractDto> UpdateAsync(Guid id, UpdatePurchaseContractRequest request, CancellationToken ct)
    {
        var contract = await db.Set<PurchaseContract>()
            .Include(x => x.Supplier)
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Contract {id} not found");

        if (contract.Status != PurchaseContractStatus.Draft)
            throw new InvalidOperationException("Only Draft contracts can be updated");

        contract.Title = request.Title;
        contract.StartDate = request.StartDate;
        contract.EndDate = request.EndDate;
        contract.PaymentTermDays = request.PaymentTermDays;
        contract.Notes = request.Notes;
        contract.AutoRenew = request.AutoRenew;
        contract.RenewalTermMonths = request.RenewalTermMonths;

        db.Set<PurchaseContractLine>().RemoveRange(contract.Lines);
        contract.Lines.Clear();

        foreach (var line in request.Lines)
        {
            contract.Lines.Add(new PurchaseContractLine
            {
                PurchaseContractId = contract.Id,
                ProductId = line.ProductId,
                ProductVariantId = line.ProductVariantId,
                UnitId = line.UnitId,
                AgreedPrice = line.AgreedPrice,
                MinQuantity = line.MinQuantity,
                MaxQuantity = line.MaxQuantity,
                Notes = line.Notes
            });
        }

        await db.SaveChangesAsync(ct);
        return MapToDto(contract);
    }

    public async Task ActivateAsync(Guid id, CancellationToken ct)
    {
        var contract = await db.Set<PurchaseContract>()
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Contract {id} not found");

        if (contract.Status != PurchaseContractStatus.Draft)
            throw new InvalidOperationException("Only Draft contracts can be activated");

        contract.Status = PurchaseContractStatus.Active;
        contract.SignedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task TerminateAsync(Guid id, CancellationToken ct)
    {
        var contract = await db.Set<PurchaseContract>()
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct)
            ?? throw new KeyNotFoundException($"Contract {id} not found");

        if (contract.Status != PurchaseContractStatus.Active)
            throw new InvalidOperationException("Only Active contracts can be terminated");

        contract.Status = PurchaseContractStatus.Terminated;
        await db.SaveChangesAsync(ct);
    }

    public async Task<List<ContractLookupDto>> LookupAsync(string? search, CancellationToken ct)
    {
        var query = db.Set<PurchaseContract>().AsNoTracking()
            .Include(x => x.Supplier)
            .Where(x => !x.IsDeleted && x.Status == PurchaseContractStatus.Active);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(x => x.ContractNumber.Contains(search) || x.Supplier.Name.Contains(search));

        return await query
            .OrderBy(x => x.ContractNumber)
            .Take(20)
            .Select(x => new ContractLookupDto(x.Id, x.ContractNumber, x.Supplier.Name))
            .ToListAsync(ct);
    }

    public async Task<List<ContractLineLookupDto>> LookupLinesAsync(Guid contractId, string? search, CancellationToken ct)
    {
        var query = db.Set<PurchaseContractLine>().AsNoTracking()
            .Where(x => x.PurchaseContractId == contractId);

        return await query
            .OrderBy(x => x.ProductId)
            .Take(50)
            .Select(x => new ContractLineLookupDto(x.Id, null, x.AgreedPrice))
            .ToListAsync(ct);
    }

    private async Task<string> GenerateNumberAsync(CancellationToken ct)
    {
        var year = DateTime.UtcNow.Year;
        var pattern = $"SC-{year}";
        var lastNumber = await db.Set<PurchaseContract>()
            .Where(x => x.ContractNumber.StartsWith(pattern))
            .OrderByDescending(x => x.ContractNumber)
            .Select(x => x.ContractNumber)
            .FirstOrDefaultAsync(ct);

        var seq = 1;
        if (lastNumber != null && int.TryParse(lastNumber[pattern.Length..], out var last))
            seq = last + 1;
        return $"{pattern}{seq:D4}";
    }

    private static PurchaseContractDto MapToDto(PurchaseContract c)
    {
        var lines = c.Lines.Select(l => new PurchaseContractLineDto(
            l.Id, l.ProductId, null, l.ProductVariantId, l.UnitId, null,
            l.AgreedPrice, l.MinQuantity, l.MaxQuantity, l.Notes)).ToList();

        return new PurchaseContractDto(
            c.Id, c.ContractNumber, c.SupplierId, c.Supplier?.Name, c.Title,
            c.StartDate, c.EndDate, c.Status, c.PaymentTermDays, c.Notes,
            c.SignedBy, c.SignedAt, c.AutoRenew, c.RenewalTermMonths, c.CreatedAt, lines);
    }
}
