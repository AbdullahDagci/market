using ERP.Application.Features.Sales.DTOs;

namespace ERP.Application.Features.Sales.Services;

public interface ISaleReturnService
{
    Task<SaleReturnDto> CreateAsync(CreateSaleReturnRequest request, CancellationToken ct = default);
    Task<SaleReturnDto> CompleteAsync(Guid id, CancellationToken ct = default);
    Task<SaleReturnDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
}
