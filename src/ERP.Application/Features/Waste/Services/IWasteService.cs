using ERP.Application.Common;
using ERP.Application.Features.Waste.DTOs;

namespace ERP.Application.Features.Waste.Services;

public interface IWasteService
{
    Task<PagedResult<WasteRecordDto>> GetPagedAsync(WasteFilterRequest filter, CancellationToken ct = default);
    Task<WasteRecordDetailDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<WasteRecordDto> CreateAsync(CreateWasteRecordRequest request, CancellationToken ct = default);
    Task<WasteRecordItemDto> AddItemAsync(Guid recordId, AddWasteRecordItemRequest request, CancellationToken ct = default);
    Task SubmitAsync(Guid id, CancellationToken ct = default);
    Task ApproveAsync(Guid id, CancellationToken ct = default);
    Task RejectAsync(Guid id, string? reason, CancellationToken ct = default);
}
