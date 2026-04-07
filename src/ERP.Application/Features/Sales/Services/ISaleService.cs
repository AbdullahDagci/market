using ERP.Application.Common;
using ERP.Application.Features.Sales.DTOs;

namespace ERP.Application.Features.Sales.Services;

public interface ISaleService
{
    Task<SaleDto> CreateAsync(CreateSaleRequest request, CancellationToken ct = default);
    Task<SaleDto> AddItemAsync(Guid saleId, AddSaleItemRequest request, CancellationToken ct = default);
    Task<SaleDto> UpdateItemAsync(Guid saleId, Guid itemId, UpdateSaleItemRequest request, CancellationToken ct = default);
    Task<SaleDto> RemoveItemAsync(Guid saleId, Guid itemId, CancellationToken ct = default);
    Task<SaleDto> CompleteAsync(Guid saleId, CompleteSaleRequest request, CancellationToken ct = default);
    Task<SaleDto> CancelAsync(Guid saleId, CancellationToken ct = default);
    Task<SaleDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<SaleListDto>> GetPagedAsync(SaleFilterRequest filter, CancellationToken ct = default);
    Task<ReceiptDto?> GetReceiptAsync(Guid saleId, CancellationToken ct = default);
}
