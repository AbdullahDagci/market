using ERP.Application.Features.Transfer.DTOs;
using ERP.Domain.Features.Transfer.Entities;
using ERP.Domain.Features.Transfer.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Transfer.Services;

public class TransferDashboardService(DbContext db) : ITransferDashboardService
{
    public async Task<TransferDashboardDto> GetDashboardAsync(CancellationToken ct = default)
    {
        var pendingRequisitions = await db.Set<StoreRequisition>()
            .CountAsync(x => x.Status == RequisitionStatus.Submitted, ct);

        var awaitingShipment = await db.Set<TransferOrder>()
            .CountAsync(x => x.Status == TransferOrderStatus.Approved, ct);

        var awaitingReceipt = await db.Set<TransferOrder>()
            .CountAsync(x => x.Status == TransferOrderStatus.Shipped || x.Status == TransferOrderStatus.PartiallyReceived, ct);

        var openDiscrepancies = await db.Set<TransferDiscrepancy>()
            .CountAsync(x => x.Status == DiscrepancyStatus.Open || x.Status == DiscrepancyStatus.UnderInvestigation, ct);

        return new TransferDashboardDto(pendingRequisitions, awaitingShipment, awaitingReceipt, openDiscrepancies);
    }
}
