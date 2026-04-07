using ERP.Application.Features.Sales.DTOs;
using ERP.Domain.Common;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Sales.Services;

public class CashSessionService(AppDbContext db, ICurrentUserService currentUser) : ICashSessionService
{
    public async Task<CashSessionDto> OpenAsync(OpenCashSessionRequest request, CancellationToken ct = default)
    {
        // Check no active session on this register
        var existing = await db.CashSessions
            .AnyAsync(x => x.RegisterId == request.RegisterId && x.Status == CashSessionStatus.Open, ct);

        if (existing)
            throw new InvalidOperationException("Bu kasada zaten açık bir oturum var.");

        var session = new CashSession
        {
            StoreId = request.StoreId,
            RegisterId = request.RegisterId,
            OpenedBy = currentUser.UserName ?? "system",
            OpenedAt = DateTime.UtcNow,
            OpeningBalance = request.OpeningBalance,
            Status = CashSessionStatus.Open,
            Notes = request.Notes
        };

        db.CashSessions.Add(session);
        await db.SaveChangesAsync(ct);

        return MapToDto(session);
    }

    public async Task<CashSessionDto> CloseAsync(Guid id, CloseCashSessionRequest request, CancellationToken ct = default)
    {
        var session = await db.CashSessions
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new InvalidOperationException("Kasa oturumu bulunamadı.");

        if (session.Status != CashSessionStatus.Open)
            throw new InvalidOperationException("Sadece açık oturumlar kapatılabilir.");

        // Calculate expected balance: opening + cash sales - cash returns
        var cashSalesTotal = await db.Payments
            .Where(p => p.Sale.CashSessionId == id
                        && p.Sale.Status == SaleStatus.Completed
                        && p.PaymentMethod == PaymentMethod.Cash)
            .SumAsync(p => p.Amount, ct);

        var cashReturnTotal = await db.SaleReturnItems
            .Where(ri => ri.SaleReturn.CashSessionId == id
                         && ri.SaleReturn.Status == SaleReturnStatus.Completed)
            .SumAsync(ri => ri.LineTotal, ct);

        session.ExpectedBalance = session.OpeningBalance + cashSalesTotal - cashReturnTotal;
        session.ClosingBalance = request.ClosingBalance;
        session.Difference = request.ClosingBalance - session.ExpectedBalance;
        session.ClosedBy = currentUser.UserName ?? "system";
        session.ClosedAt = DateTime.UtcNow;
        session.Status = CashSessionStatus.Closed;
        if (request.Notes != null) session.Notes = request.Notes;

        await db.SaveChangesAsync(ct);
        return MapToDto(session);
    }

    public async Task<CashSessionDto?> GetActiveAsync(Guid storeId, Guid registerId, CancellationToken ct = default)
    {
        var session = await db.CashSessions
            .FirstOrDefaultAsync(x => x.StoreId == storeId
                                      && x.RegisterId == registerId
                                      && x.Status == CashSessionStatus.Open, ct);

        return session is null ? null : MapToDto(session);
    }

    public async Task<CashSessionDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var session = await db.CashSessions.FirstOrDefaultAsync(x => x.Id == id, ct);
        return session is null ? null : MapToDto(session);
    }

    private static CashSessionDto MapToDto(CashSession s) => new(
        s.Id, s.StoreId, s.RegisterId, s.OpenedBy, s.OpenedAt,
        s.ClosedBy, s.ClosedAt, s.OpeningBalance, s.ClosingBalance,
        s.ExpectedBalance, s.Difference, s.Status, s.Notes);
}
