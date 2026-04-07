using ERP.Application.Features.Sales.DTOs;

namespace ERP.Application.Features.Sales.Services;

public interface ICashSessionService
{
    Task<CashSessionDto> OpenAsync(OpenCashSessionRequest request, CancellationToken ct = default);
    Task<CashSessionDto> CloseAsync(Guid id, CloseCashSessionRequest request, CancellationToken ct = default);
    Task<CashSessionDto?> GetActiveAsync(Guid storeId, Guid registerId, CancellationToken ct = default);
    Task<CashSessionDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
}
