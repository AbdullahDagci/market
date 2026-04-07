using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ERP.Application.Features.Sales.Services;

public class FiscalService(AppDbContext db, IOkcDriverFactory driverFactory, ILogger<FiscalService> logger) : IFiscalService
{
    public async Task<FiscalReceipt> SendSaleReceiptAsync(Guid saleId, Guid fiscalDeviceId, CancellationToken ct = default)
    {
        var sale = await db.Sales
            .Include(s => s.Items)
            .Include(s => s.Payments)
            .FirstOrDefaultAsync(s => s.Id == saleId, ct)
            ?? throw new InvalidOperationException("Satış bulunamadı.");

        var device = await db.OkcDevices.FirstOrDefaultAsync(d => d.Id == fiscalDeviceId, ct)
            ?? throw new InvalidOperationException("ÖKC cihazı bulunamadı.");

        // ÖKC request oluştur
        var request = new OkcReceiptRequest
        {
            Items = sale.Items.Select(i => new OkcReceiptItem
            {
                Name = i.ProductName,
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice,
                KdvRate = (int)i.TaxRate,
                Barcode = i.Barcode,
                DiscountAmount = i.DiscountAmount
            }).ToList(),
            Payments = sale.Payments.Select(p => new OkcPaymentLine
            {
                Type = MapPaymentType(p.PaymentMethod),
                Amount = p.Amount
            }).ToList(),
            TotalDiscount = sale.DiscountTotal
        };

        // Driver ile fişi bas
        await using var driver = driverFactory.Create(device);
        var connected = await driver.ConnectAsync(ct);
        if (!connected)
        {
            return await SaveFailedReceipt(saleId, null, fiscalDeviceId, FiscalReceiptType.Sale,
                sale.GrandTotal, "ÖKC cihazına bağlanılamadı.", ct);
        }

        var result = await driver.PrintSaleReceiptAsync(request, ct);

        // Sonucu kaydet
        var taxBreakdown = BuildTaxBreakdown(sale.Items);
        var receipt = new FiscalReceipt
        {
            SaleId = saleId,
            FiscalDeviceId = fiscalDeviceId,
            ReceiptType = FiscalReceiptType.Sale,
            FiscalDate = result.FiscalDate,
            TotalAmount = sale.GrandTotal,
            TaxBreakdown = taxBreakdown,
            RawResponse = result.RawResponse,
            FiscalReceiptNumber = result.FiscalReceiptNumber,
            ZReportNumber = result.ZReportNumber,
            Status = result.Success ? FiscalReceiptStatus.Success : FiscalReceiptStatus.Failed,
            ErrorMessage = result.ErrorMessage
        };

        db.FiscalReceipts.Add(receipt);
        await db.SaveChangesAsync(ct);

        if (result.Success)
            logger.LogInformation("Mali fiş basıldı: Satış={SaleId}, Fiş={ReceiptNo}", saleId, result.FiscalReceiptNumber);
        else
            logger.LogError("Mali fiş basılamadı: Satış={SaleId}, Hata={Error}", saleId, result.ErrorMessage);

        return receipt;
    }

    public async Task<FiscalReceipt> SendReturnReceiptAsync(Guid saleReturnId, Guid fiscalDeviceId, CancellationToken ct = default)
    {
        var saleReturn = await db.SaleReturns
            .Include(r => r.Items).ThenInclude(i => i.OriginalSaleItem)
            .FirstOrDefaultAsync(r => r.Id == saleReturnId, ct)
            ?? throw new InvalidOperationException("İade bulunamadı.");

        var device = await db.OkcDevices.FirstOrDefaultAsync(d => d.Id == fiscalDeviceId, ct)
            ?? throw new InvalidOperationException("ÖKC cihazı bulunamadı.");

        var request = new OkcReceiptRequest
        {
            Items = saleReturn.Items.Select(i => new OkcReceiptItem
            {
                Name = i.OriginalSaleItem?.ProductName ?? "Ürün",
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice,
                KdvRate = (int)(i.OriginalSaleItem?.TaxRate ?? 0)
            }).ToList(),
            Payments = [new OkcPaymentLine { Type = OkcPaymentType.Cash, Amount = saleReturn.GrandTotal }]
        };

        await using var driver = driverFactory.Create(device);
        var connected = await driver.ConnectAsync(ct);
        if (!connected)
        {
            return await SaveFailedReceipt(null, saleReturnId, fiscalDeviceId, FiscalReceiptType.Return,
                saleReturn.GrandTotal, "ÖKC cihazına bağlanılamadı.", ct);
        }

        var result = await driver.PrintReturnReceiptAsync(request, ct);

        var receipt = new FiscalReceipt
        {
            SaleReturnId = saleReturnId,
            FiscalDeviceId = fiscalDeviceId,
            ReceiptType = FiscalReceiptType.Return,
            FiscalDate = result.FiscalDate,
            TotalAmount = saleReturn.GrandTotal,
            RawResponse = result.RawResponse,
            FiscalReceiptNumber = result.FiscalReceiptNumber,
            ZReportNumber = result.ZReportNumber,
            Status = result.Success ? FiscalReceiptStatus.Success : FiscalReceiptStatus.Failed,
            ErrorMessage = result.ErrorMessage
        };

        db.FiscalReceipts.Add(receipt);
        await db.SaveChangesAsync(ct);

        return receipt;
    }

    public async Task<FiscalZReport> SendZReportAsync(Guid fiscalDeviceId, CancellationToken ct = default)
    {
        var device = await db.OkcDevices.FirstOrDefaultAsync(d => d.Id == fiscalDeviceId, ct)
            ?? throw new InvalidOperationException("ÖKC cihazı bulunamadı.");

        await using var driver = driverFactory.Create(device);
        var connected = await driver.ConnectAsync(ct);
        if (!connected)
            throw new InvalidOperationException("ÖKC cihazına bağlanılamadı.");

        var result = await driver.PrintZReportAsync(ct);
        if (!result.Success)
            throw new InvalidOperationException($"Z Raporu alınamadı: {result.ErrorMessage}");

        var zReport = new FiscalZReport
        {
            FiscalDeviceId = fiscalDeviceId,
            ZReportNumber = result.ZReportNumber ?? $"Z-{DateTime.UtcNow:yyyyMMddHHmmss}",
            ReportDate = DateTime.UtcNow,
            DailySalesTotal = result.DailySalesTotal,
            DailyReturnTotal = result.DailyReturnTotal,
            DailySalesCount = result.DailySalesCount,
            DailyReturnCount = result.DailyReturnCount,
            TaxBreakdown = result.TaxBreakdown,
            RawResponse = result.RawResponse
        };

        db.FiscalZReports.Add(zReport);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("Z Raporu kaydedildi: Cihaz={DeviceId}, Z={ZNo}", fiscalDeviceId, zReport.ZReportNumber);
        return zReport;
    }

    // ── Yardımcılar ──

    private async Task<FiscalReceipt> SaveFailedReceipt(Guid? saleId, Guid? saleReturnId, Guid fiscalDeviceId,
        FiscalReceiptType type, decimal totalAmount, string error, CancellationToken ct)
    {
        var receipt = new FiscalReceipt
        {
            SaleId = saleId,
            SaleReturnId = saleReturnId,
            FiscalDeviceId = fiscalDeviceId,
            ReceiptType = type,
            FiscalDate = DateTime.UtcNow,
            TotalAmount = totalAmount,
            Status = FiscalReceiptStatus.Failed,
            ErrorMessage = error
        };

        db.FiscalReceipts.Add(receipt);
        await db.SaveChangesAsync(ct);
        return receipt;
    }

    private static OkcPaymentType MapPaymentType(Domain.Sales.Enums.PaymentMethod method) => method switch
    {
        Domain.Sales.Enums.PaymentMethod.Cash => OkcPaymentType.Cash,
        Domain.Sales.Enums.PaymentMethod.CreditCard => OkcPaymentType.CreditCard,
        Domain.Sales.Enums.PaymentMethod.DebitCard => OkcPaymentType.DebitCard,
        Domain.Sales.Enums.PaymentMethod.MealCard => OkcPaymentType.MealCard,
        _ => OkcPaymentType.Other
    };

    private static string BuildTaxBreakdown(ICollection<SaleItem> items)
    {
        var breakdown = items
            .GroupBy(i => i.TaxRate)
            .Select(g => new { rate = g.Key, baseAmount = g.Sum(i => i.LineTotal - i.TaxAmount), tax = g.Sum(i => i.TaxAmount) })
            .ToList();
        return System.Text.Json.JsonSerializer.Serialize(breakdown);
    }
}
