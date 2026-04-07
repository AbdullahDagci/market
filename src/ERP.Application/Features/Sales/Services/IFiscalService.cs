using ERP.Domain.Sales.Entities;

namespace ERP.Application.Features.Sales.Services;

public interface IFiscalService
{
    Task<FiscalReceipt> SendSaleReceiptAsync(Guid saleId, Guid fiscalDeviceId, CancellationToken ct = default);
    Task<FiscalReceipt> SendReturnReceiptAsync(Guid saleReturnId, Guid fiscalDeviceId, CancellationToken ct = default);
    Task<FiscalZReport> SendZReportAsync(Guid fiscalDeviceId, CancellationToken ct = default);
}
