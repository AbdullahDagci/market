using ERP.Domain.Entities;

namespace ERP.Application.Features.Sales.Services;

/// <summary>
/// ÖKC cihaz tipine göre uygun driver'ı oluşturur.
/// </summary>
public interface IOkcDriverFactory
{
    IOkcDriver Create(OkcDevice device);
}

/// <summary>
/// ÖKC cihazı ile iletişim sağlayan driver arayüzü.
/// Her marka/model için ayrı implementasyon yapılır.
/// </summary>
public interface IOkcDriver : IAsyncDisposable
{
    bool IsConnected { get; }
    Task<bool> ConnectAsync(CancellationToken ct = default);
    Task DisconnectAsync(CancellationToken ct = default);

    // Fiş işlemleri
    Task<OkcReceiptResult> PrintSaleReceiptAsync(OkcReceiptRequest request, CancellationToken ct = default);
    Task<OkcReceiptResult> PrintReturnReceiptAsync(OkcReceiptRequest request, CancellationToken ct = default);
    Task<OkcReceiptResult> VoidReceiptAsync(string fiscalReceiptNumber, CancellationToken ct = default);

    // Raporlar
    Task<OkcZReportResult> PrintZReportAsync(CancellationToken ct = default);
    Task<OkcReportResult> PrintXReportAsync(CancellationToken ct = default);

    // Durum
    Task<OkcDeviceStatusResult> GetStatusAsync(CancellationToken ct = default);
}

// ── Request / Response DTOs ──

public class OkcReceiptRequest
{
    public List<OkcReceiptItem> Items { get; set; } = [];
    public List<OkcPaymentLine> Payments { get; set; } = [];
    public string? CustomerName { get; set; }
    public string? CustomerTaxNumber { get; set; }
    public decimal TotalDiscount { get; set; }
}

public class OkcReceiptItem
{
    public string Name { get; set; } = string.Empty;        // Max 40 karakter
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }                   // KDV dahil
    public int KdvRate { get; set; }                          // 1, 10, 20
    public string? Barcode { get; set; }
    public decimal DiscountAmount { get; set; }
    public string DepartmentCode { get; set; } = "01";       // Departman kodu
}

public class OkcPaymentLine
{
    public OkcPaymentType Type { get; set; }
    public decimal Amount { get; set; }
}

public enum OkcPaymentType
{
    Cash = 0,
    CreditCard = 1,
    DebitCard = 2,
    MealCard = 3,
    Other = 9
}

public class OkcReceiptResult
{
    public bool Success { get; set; }
    public string? FiscalReceiptNumber { get; set; }
    public string? ZReportNumber { get; set; }
    public string? ErrorMessage { get; set; }
    public string? RawResponse { get; set; }
    public DateTime FiscalDate { get; set; } = DateTime.UtcNow;
}

public class OkcZReportResult
{
    public bool Success { get; set; }
    public string? ZReportNumber { get; set; }
    public decimal DailySalesTotal { get; set; }
    public decimal DailyReturnTotal { get; set; }
    public int DailySalesCount { get; set; }
    public int DailyReturnCount { get; set; }
    public string? TaxBreakdown { get; set; }  // JSON
    public string? RawResponse { get; set; }
    public string? ErrorMessage { get; set; }
}

public class OkcReportResult
{
    public bool Success { get; set; }
    public string? RawResponse { get; set; }
    public string? ErrorMessage { get; set; }
}

public class OkcDeviceStatusResult
{
    public bool IsConnected { get; set; }
    public bool IsReady { get; set; }
    public bool HasPaper { get; set; }
    public bool FiscalMemoryOk { get; set; }
    public string? LastZReportNumber { get; set; }
    public string? FirmwareVersion { get; set; }
    public string? SerialNumber { get; set; }
    public string? ErrorMessage { get; set; }
    public string? RawResponse { get; set; }
}
