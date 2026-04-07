using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;

namespace ERP.Application.Features.Procurement.Services;

public interface IContractService
{
    Task<PagedResult<PurchaseContractDto>> GetPagedAsync(PurchaseContractFilterRequest filter, CancellationToken ct = default);
    Task<PurchaseContractDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PurchaseContractDto> CreateAsync(CreatePurchaseContractRequest request, CancellationToken ct = default);
    Task<PurchaseContractDto> UpdateAsync(Guid id, UpdatePurchaseContractRequest request, CancellationToken ct = default);
    Task ActivateAsync(Guid id, CancellationToken ct = default);
    Task TerminateAsync(Guid id, CancellationToken ct = default);
    Task<List<ContractLookupDto>> LookupAsync(string? search, CancellationToken ct = default);
    Task<List<ContractLineLookupDto>> LookupLinesAsync(Guid contractId, string? search, CancellationToken ct = default);
}
