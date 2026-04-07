using ERP.Application.Common;
using ERP.Application.Features.Procurement.DTOs;

namespace ERP.Application.Features.Procurement.Services;

public interface IGoodsReceiptService
{
    Task<PagedResult<GoodsReceiptDto>> GetAllPagedAsync(int pageNumber, int pageSize, string? search = null, CancellationToken ct = default);
    Task<PagedResult<GoodsReceiptDto>> GetByPurchaseOrderPagedAsync(Guid purchaseOrderId, GoodsReceiptFilterRequest filter, CancellationToken ct = default);
    Task<GoodsReceiptDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<GoodsReceiptDto> CreateAsync(Guid purchaseOrderId, CreateGoodsReceiptRequest request, CancellationToken ct = default);
}
