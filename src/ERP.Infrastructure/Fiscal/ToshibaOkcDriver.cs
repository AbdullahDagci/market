using System.Net.Sockets;
using System.Text;
using ERP.Application.Features.Sales.Services;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.Fiscal;

/// <summary>
/// Toshiba 6145-1TF Tek İstasyonlu ÖKC driver'ı.
/// TCP/IP üzerinden iletişim kurar.
///
/// Protokol: STX (0x02) + Komut + ETX (0x03) + BCC (XOR checksum)
/// Yanıt:    ACK (0x06) başarılı, NAK (0x15) hatalı
/// </summary>
public class ToshibaOkcDriver : IOkcDriver
{
    private readonly string _ipAddress;
    private readonly int _port;
    private readonly ILogger<ToshibaOkcDriver> _logger;
    private TcpClient? _client;
    private NetworkStream? _stream;
    private readonly SemaphoreSlim _lock = new(1, 1);
    private readonly TimeSpan _timeout = TimeSpan.FromSeconds(10);

    // Toshiba 6145 protokol sabitleri
    private const byte STX = 0x02;
    private const byte ETX = 0x03;
    private const byte ACK = 0x06;
    private const byte NAK = 0x15;
    private const byte SEP = 0x1C; // Field separator

    // KDV departman kodları (Toshiba 6145 mapping)
    // Departman 1 = %20 KDV, Departman 2 = %10 KDV, Departman 3 = %1 KDV, Departman 4 = %0 KDV
    private static readonly Dictionary<int, byte> KdvDepartmentMap = new()
    {
        { 20, 1 },
        { 10, 2 },
        { 1, 3 },
        { 0, 4 },
        { 8, 2 },  // %8 → Dept 2
        { 18, 1 }, // %18 → Dept 1
    };

    public bool IsConnected => _client?.Connected == true;

    public ToshibaOkcDriver(string ipAddress, int port, ILogger<ToshibaOkcDriver> logger)
    {
        _ipAddress = ipAddress;
        _port = port;
        _logger = logger;
    }

    public async Task<bool> ConnectAsync(CancellationToken ct = default)
    {
        try
        {
            if (IsConnected) return true;

            _client = new TcpClient();
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            cts.CancelAfter(_timeout);

            await _client.ConnectAsync(_ipAddress, _port, cts.Token);
            _stream = _client.GetStream();
            _stream.ReadTimeout = (int)_timeout.TotalMilliseconds;
            _stream.WriteTimeout = (int)_timeout.TotalMilliseconds;

            _logger.LogInformation("Toshiba 6145 ÖKC bağlantısı kuruldu: {Ip}:{Port}", _ipAddress, _port);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Toshiba 6145 ÖKC bağlantı hatası: {Ip}:{Port}", _ipAddress, _port);
            return false;
        }
    }

    public async Task DisconnectAsync(CancellationToken ct = default)
    {
        try
        {
            if (_stream != null)
            {
                await _stream.DisposeAsync();
                _stream = null;
            }
            _client?.Dispose();
            _client = null;
            _logger.LogInformation("Toshiba 6145 ÖKC bağlantısı kapatıldı");
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "ÖKC bağlantı kapatma hatası");
        }
    }

    public async Task<OkcReceiptResult> PrintSaleReceiptAsync(OkcReceiptRequest request, CancellationToken ct = default)
    {
        await _lock.WaitAsync(ct);
        try
        {
            await EnsureConnectedAsync(ct);

            // 1. Fiş aç
            var openResult = await SendCommandAsync(BuildOpenReceiptCommand(), ct);
            if (!openResult.Success)
                return new OkcReceiptResult { Success = false, ErrorMessage = $"Fiş açılamadı: {openResult.Error}", RawResponse = openResult.RawData };

            // 2. Ürünleri ekle
            foreach (var item in request.Items)
            {
                var itemResult = await SendCommandAsync(BuildSaleItemCommand(item), ct);
                if (!itemResult.Success)
                {
                    await SendCommandAsync(BuildVoidCurrentReceiptCommand(), ct);
                    return new OkcReceiptResult { Success = false, ErrorMessage = $"Ürün eklenemedi ({item.Name}): {itemResult.Error}", RawResponse = itemResult.RawData };
                }

                // Satır indirimi varsa
                if (item.DiscountAmount > 0)
                {
                    var discResult = await SendCommandAsync(BuildLineDiscountCommand(item.DiscountAmount), ct);
                    if (!discResult.Success)
                        _logger.LogWarning("Satır indirimi uygulanamadı: {Item}, {Error}", item.Name, discResult.Error);
                }
            }

            // 3. Toplam indirim varsa
            if (request.TotalDiscount > 0)
            {
                var discResult = await SendCommandAsync(BuildTotalDiscountCommand(request.TotalDiscount), ct);
                if (!discResult.Success)
                    _logger.LogWarning("Toplam indirim uygulanamadı: {Error}", discResult.Error);
            }

            // 4. Ödeme satırları
            foreach (var payment in request.Payments)
            {
                var payResult = await SendCommandAsync(BuildPaymentCommand(payment), ct);
                if (!payResult.Success)
                {
                    await SendCommandAsync(BuildVoidCurrentReceiptCommand(), ct);
                    return new OkcReceiptResult { Success = false, ErrorMessage = $"Ödeme eklenemedi: {payResult.Error}", RawResponse = payResult.RawData };
                }
            }

            // 5. Fiş kapat
            var closeResult = await SendCommandAsync(BuildCloseReceiptCommand(), ct);
            if (!closeResult.Success)
                return new OkcReceiptResult { Success = false, ErrorMessage = $"Fiş kapatılamadı: {closeResult.Error}", RawResponse = closeResult.RawData };

            // Yanıttan fiş numarası ve Z rapor numarası parse et
            var (fiscalNo, zNo) = ParseReceiptCloseResponse(closeResult.RawData);

            _logger.LogInformation("Satış fişi basıldı: Fiş={FiscalNo}, Z={ZNo}", fiscalNo, zNo);

            return new OkcReceiptResult
            {
                Success = true,
                FiscalReceiptNumber = fiscalNo,
                ZReportNumber = zNo,
                RawResponse = closeResult.RawData,
                FiscalDate = DateTime.UtcNow
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Satış fişi basma hatası");
            return new OkcReceiptResult { Success = false, ErrorMessage = ex.Message };
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<OkcReceiptResult> PrintReturnReceiptAsync(OkcReceiptRequest request, CancellationToken ct = default)
    {
        await _lock.WaitAsync(ct);
        try
        {
            await EnsureConnectedAsync(ct);

            // İade fişi aç
            var openResult = await SendCommandAsync(BuildOpenReturnReceiptCommand(), ct);
            if (!openResult.Success)
                return new OkcReceiptResult { Success = false, ErrorMessage = $"İade fişi açılamadı: {openResult.Error}" };

            foreach (var item in request.Items)
            {
                var itemResult = await SendCommandAsync(BuildSaleItemCommand(item), ct);
                if (!itemResult.Success)
                {
                    await SendCommandAsync(BuildVoidCurrentReceiptCommand(), ct);
                    return new OkcReceiptResult { Success = false, ErrorMessage = $"İade kalemi eklenemedi: {itemResult.Error}" };
                }
            }

            foreach (var payment in request.Payments)
            {
                var payResult = await SendCommandAsync(BuildPaymentCommand(payment), ct);
                if (!payResult.Success)
                {
                    await SendCommandAsync(BuildVoidCurrentReceiptCommand(), ct);
                    return new OkcReceiptResult { Success = false, ErrorMessage = $"İade ödemesi eklenemedi: {payResult.Error}" };
                }
            }

            var closeResult = await SendCommandAsync(BuildCloseReceiptCommand(), ct);
            if (!closeResult.Success)
                return new OkcReceiptResult { Success = false, ErrorMessage = $"İade fişi kapatılamadı: {closeResult.Error}" };

            var (fiscalNo, zNo) = ParseReceiptCloseResponse(closeResult.RawData);

            _logger.LogInformation("İade fişi basıldı: Fiş={FiscalNo}", fiscalNo);

            return new OkcReceiptResult
            {
                Success = true,
                FiscalReceiptNumber = fiscalNo,
                ZReportNumber = zNo,
                RawResponse = closeResult.RawData,
                FiscalDate = DateTime.UtcNow
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İade fişi basma hatası");
            return new OkcReceiptResult { Success = false, ErrorMessage = ex.Message };
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<OkcReceiptResult> VoidReceiptAsync(string fiscalReceiptNumber, CancellationToken ct = default)
    {
        await _lock.WaitAsync(ct);
        try
        {
            await EnsureConnectedAsync(ct);
            var result = await SendCommandAsync(BuildVoidCurrentReceiptCommand(), ct);
            return new OkcReceiptResult
            {
                Success = result.Success,
                ErrorMessage = result.Error,
                RawResponse = result.RawData
            };
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<OkcZReportResult> PrintZReportAsync(CancellationToken ct = default)
    {
        await _lock.WaitAsync(ct);
        try
        {
            await EnsureConnectedAsync(ct);

            var result = await SendCommandAsync(BuildZReportCommand(), ct);
            if (!result.Success)
                return new OkcZReportResult { Success = false, ErrorMessage = $"Z Raporu alınamadı: {result.Error}" };

            var zResult = ParseZReportResponse(result.RawData);
            _logger.LogInformation("Z Raporu basıldı: {ZNo}", zResult.ZReportNumber);
            return zResult;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Z Raporu hatası");
            return new OkcZReportResult { Success = false, ErrorMessage = ex.Message };
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<OkcReportResult> PrintXReportAsync(CancellationToken ct = default)
    {
        await _lock.WaitAsync(ct);
        try
        {
            await EnsureConnectedAsync(ct);
            var result = await SendCommandAsync(BuildXReportCommand(), ct);
            return new OkcReportResult
            {
                Success = result.Success,
                RawResponse = result.RawData,
                ErrorMessage = result.Error
            };
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<OkcDeviceStatusResult> GetStatusAsync(CancellationToken ct = default)
    {
        await _lock.WaitAsync(ct);
        try
        {
            if (!IsConnected)
            {
                var connected = await ConnectAsync(ct);
                if (!connected)
                    return new OkcDeviceStatusResult { IsConnected = false, ErrorMessage = "Cihaza bağlanılamadı" };
            }

            var result = await SendCommandAsync(BuildStatusCommand(), ct);
            if (!result.Success)
                return new OkcDeviceStatusResult { IsConnected = true, IsReady = false, ErrorMessage = result.Error };

            return ParseStatusResponse(result.RawData);
        }
        catch (Exception ex)
        {
            return new OkcDeviceStatusResult { IsConnected = false, ErrorMessage = ex.Message };
        }
        finally
        {
            _lock.Release();
        }
    }

    // ── Komut oluşturma (Toshiba 6145 protokolü) ──

    /// <summary>Satış fişi aç (Komut: 0x30)</summary>
    private static byte[] BuildOpenReceiptCommand()
        => BuildCommand(0x30, "1"u8.ToArray()); // 1 = Satış fişi

    /// <summary>İade fişi aç</summary>
    private static byte[] BuildOpenReturnReceiptCommand()
        => BuildCommand(0x30, "2"u8.ToArray()); // 2 = İade fişi

    /// <summary>Ürün satışı (Komut: 0x31)</summary>
    private byte[] BuildSaleItemCommand(OkcReceiptItem item)
    {
        var dept = KdvDepartmentMap.GetValueOrDefault(item.KdvRate, (byte)1);
        // Format: Departman + SEP + Ürün Adı + SEP + Fiyat + SEP + Miktar
        var name = TruncateTurkish(item.Name, 40);
        var price = FormatDecimal(item.UnitPrice);
        var qty = FormatDecimal(item.Quantity);
        var data = $"{dept}{(char)SEP}{name}{(char)SEP}{price}{(char)SEP}{qty}";
        return BuildCommand(0x31, Encoding.GetEncoding("windows-1254").GetBytes(data));
    }

    /// <summary>Satır indirimi (Komut: 0x35)</summary>
    private static byte[] BuildLineDiscountCommand(decimal amount)
        => BuildCommand(0x35, Encoding.ASCII.GetBytes($"0{(char)SEP}{FormatDecimal(amount)}")); // 0 = Tutar bazlı

    /// <summary>Toplam indirim (Komut: 0x36)</summary>
    private static byte[] BuildTotalDiscountCommand(decimal amount)
        => BuildCommand(0x36, Encoding.ASCII.GetBytes($"0{(char)SEP}{FormatDecimal(amount)}"));

    /// <summary>Ödeme satırı (Komut: 0x33)</summary>
    private static byte[] BuildPaymentCommand(OkcPaymentLine payment)
    {
        // Ödeme tipleri: 0=Nakit, 1=Kredi Kartı, 2=Çek, 3=Diğer
        var type = payment.Type switch
        {
            OkcPaymentType.Cash => "0",
            OkcPaymentType.CreditCard => "1",
            OkcPaymentType.DebitCard => "1",  // Banka kartı da kredi kartı olarak
            OkcPaymentType.MealCard => "3",
            _ => "3"
        };
        var data = $"{type}{(char)SEP}{FormatDecimal(payment.Amount)}";
        return BuildCommand(0x33, Encoding.ASCII.GetBytes(data));
    }

    /// <summary>Fiş kapat (Komut: 0x34)</summary>
    private static byte[] BuildCloseReceiptCommand()
        => BuildCommand(0x34, Array.Empty<byte>());

    /// <summary>Açık fişi iptal et (Komut: 0x38)</summary>
    private static byte[] BuildVoidCurrentReceiptCommand()
        => BuildCommand(0x38, Array.Empty<byte>());

    /// <summary>Z Raporu (Komut: 0x40)</summary>
    private static byte[] BuildZReportCommand()
        => BuildCommand(0x40, Array.Empty<byte>());

    /// <summary>X Raporu (Komut: 0x41)</summary>
    private static byte[] BuildXReportCommand()
        => BuildCommand(0x41, Array.Empty<byte>());

    /// <summary>Durum sorgula (Komut: 0x4A)</summary>
    private static byte[] BuildStatusCommand()
        => BuildCommand(0x4A, Array.Empty<byte>());

    // ── Protokol yardımcıları ──

    /// <summary>
    /// Toshiba 6145 komut paketi oluştur.
    /// Format: STX + Komut(1) + Data(N) + ETX + BCC(1)
    /// BCC = Komut'tan ETX'e kadar tüm byte'ların XOR'u
    /// </summary>
    private static byte[] BuildCommand(byte command, byte[] data)
    {
        var packet = new byte[3 + data.Length + 1]; // STX + cmd + data + ETX + BCC
        packet[0] = STX;
        packet[1] = command;
        Array.Copy(data, 0, packet, 2, data.Length);
        packet[2 + data.Length] = ETX;

        // BCC: XOR of everything between STX and ETX (exclusive of STX, inclusive of ETX)
        byte bcc = command;
        for (int i = 0; i < data.Length; i++)
            bcc ^= data[i];
        bcc ^= ETX;
        packet[3 + data.Length] = bcc;

        return packet;
    }

    private async Task<CommandResult> SendCommandAsync(byte[] command, CancellationToken ct)
    {
        if (_stream == null)
            return new CommandResult(false, "Bağlantı yok", null);

        const int maxRetries = 3;
        for (int attempt = 1; attempt <= maxRetries; attempt++)
        {
            try
            {
                // Gönder
                await _stream.WriteAsync(command, ct);
                await _stream.FlushAsync(ct);

                // Yanıt oku (timeout ile)
                var response = await ReadResponseAsync(ct);

                if (response.Length == 0)
                {
                    if (attempt < maxRetries)
                    {
                        _logger.LogWarning("ÖKC yanıt vermedi, tekrar deneniyor ({Attempt}/{Max})", attempt, maxRetries);
                        await Task.Delay(2000, ct);
                        continue;
                    }
                    return new CommandResult(false, "ÖKC yanıt vermedi", null);
                }

                // İlk byte ACK/NAK kontrolü
                if (response[0] == NAK)
                {
                    var errorCode = response.Length > 1 ? ParseErrorCode(response) : "Bilinmeyen hata";
                    if (attempt < maxRetries)
                    {
                        _logger.LogWarning("ÖKC NAK döndü ({Error}), tekrar deneniyor ({Attempt}/{Max})", errorCode, attempt, maxRetries);
                        await Task.Delay(2000, ct);
                        continue;
                    }
                    return new CommandResult(false, errorCode, Convert.ToHexString(response));
                }

                // Başarılı yanıt
                var rawData = Convert.ToHexString(response);
                return new CommandResult(true, null, rawData);
            }
            catch (TimeoutException) when (attempt < maxRetries)
            {
                _logger.LogWarning("ÖKC zaman aşımı, tekrar deneniyor ({Attempt}/{Max})", attempt, maxRetries);
                await Task.Delay(2000, ct);
            }
            catch (IOException ex) when (attempt < maxRetries)
            {
                _logger.LogWarning(ex, "ÖKC iletişim hatası, yeniden bağlanıyor ({Attempt}/{Max})", attempt, maxRetries);
                await ReconnectAsync(ct);
            }
        }

        return new CommandResult(false, "Maksimum deneme sayısına ulaşıldı", null);
    }

    private async Task<byte[]> ReadResponseAsync(CancellationToken ct)
    {
        var buffer = new byte[4096];
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(_timeout);

        try
        {
            var bytesRead = await _stream!.ReadAsync(buffer, cts.Token);
            if (bytesRead == 0) return Array.Empty<byte>();
            return buffer[..bytesRead];
        }
        catch (OperationCanceledException)
        {
            return Array.Empty<byte>();
        }
    }

    private async Task EnsureConnectedAsync(CancellationToken ct)
    {
        if (!IsConnected)
        {
            var connected = await ConnectAsync(ct);
            if (!connected)
                throw new InvalidOperationException("ÖKC cihazına bağlanılamadı.");
        }
    }

    private async Task ReconnectAsync(CancellationToken ct)
    {
        await DisconnectAsync(ct);
        await Task.Delay(1000, ct);
        await ConnectAsync(ct);
    }

    // ── Yanıt parse ──

    private static (string? fiscalNo, string? zNo) ParseReceiptCloseResponse(string? rawHex)
    {
        if (string.IsNullOrEmpty(rawHex)) return (null, null);
        try
        {
            var bytes = Convert.FromHexString(rawHex);
            // Toshiba 6145 fiş kapanış yanıtı: ACK + Data
            // Data format: FişNo(8 byte) + SEP + ZRaporNo(4 byte)
            var dataStr = Encoding.ASCII.GetString(bytes, 1, bytes.Length - 1);
            var parts = dataStr.Split((char)SEP);
            var fiscalNo = parts.Length > 0 ? parts[0].Trim() : null;
            var zNo = parts.Length > 1 ? parts[1].Trim() : null;
            return (fiscalNo, zNo);
        }
        catch
        {
            return (null, null);
        }
    }

    private static OkcZReportResult ParseZReportResponse(string? rawHex)
    {
        var result = new OkcZReportResult { Success = true, RawResponse = rawHex };
        if (string.IsNullOrEmpty(rawHex)) return result;

        try
        {
            var bytes = Convert.FromHexString(rawHex);
            var dataStr = Encoding.ASCII.GetString(bytes, 1, bytes.Length - 1);
            var parts = dataStr.Split((char)SEP);

            // Z rapor yanıt formatı: ZNo + SEP + ToplamSatış + SEP + Toplamİade + SEP + SatışAdet + SEP + İadeAdet
            if (parts.Length >= 1) result.ZReportNumber = parts[0].Trim();
            if (parts.Length >= 2 && decimal.TryParse(parts[1], out var sales)) result.DailySalesTotal = sales;
            if (parts.Length >= 3 && decimal.TryParse(parts[2], out var returns)) result.DailyReturnTotal = returns;
            if (parts.Length >= 4 && int.TryParse(parts[3], out var sc)) result.DailySalesCount = sc;
            if (parts.Length >= 5 && int.TryParse(parts[4], out var rc)) result.DailyReturnCount = rc;
        }
        catch (Exception ex)
        {
            result.ErrorMessage = $"Z Rapor yanıtı parse edilemedi: {ex.Message}";
        }

        return result;
    }

    private static OkcDeviceStatusResult ParseStatusResponse(string? rawHex)
    {
        var result = new OkcDeviceStatusResult { IsConnected = true, RawResponse = rawHex };
        if (string.IsNullOrEmpty(rawHex)) return result;

        try
        {
            var bytes = Convert.FromHexString(rawHex);
            // Basit durum parse — byte flag'lar
            if (bytes.Length > 1)
            {
                var statusByte = bytes[1];
                result.IsReady = (statusByte & 0x01) != 0;
                result.HasPaper = (statusByte & 0x04) == 0; // 0 = kağıt var
                result.FiscalMemoryOk = (statusByte & 0x08) == 0;
            }
        }
        catch
        {
            result.IsReady = true; // Bağlantı varsa hazır kabul et
        }

        return result;
    }

    private static string ParseErrorCode(byte[] response)
    {
        if (response.Length < 2) return "Bilinmeyen hata";
        var code = response[1];
        return code switch
        {
            0x01 => "Sözdizimi hatası",
            0x02 => "Geçersiz komut",
            0x03 => "Fiş açık değil",
            0x04 => "Fiş zaten açık",
            0x05 => "Ödeme yetersiz",
            0x06 => "Kağıt yok",
            0x07 => "Mali bellek dolu",
            0x08 => "Mali bellek hatası",
            0x09 => "Cihaz meşgul",
            0x0A => "Günlük rapor gerekli (Z Raporu alınmalı)",
            _ => $"Hata kodu: 0x{code:X2}"
        };
    }

    private static string FormatDecimal(decimal value)
        => ((long)(value * 100)).ToString(); // Kuruş cinsinden

    private static string TruncateTurkish(string text, int maxLength)
    {
        if (text.Length <= maxLength) return text;
        return text[..maxLength];
    }

    private record CommandResult(bool Success, string? Error, string? RawData);

    public async ValueTask DisposeAsync()
    {
        await DisconnectAsync();
        _lock.Dispose();
        GC.SuppressFinalize(this);
    }
}
