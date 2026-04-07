using ERP.Application.Features.Sales.Services;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace ERP.Infrastructure.Fiscal;

public class OkcDriverFactory(ILoggerFactory loggerFactory) : IOkcDriverFactory
{
    public IOkcDriver Create(OkcDevice device)
    {
        if (device.ConnectionType == OkcConnectionType.TCP)
        {
            if (string.IsNullOrEmpty(device.IpAddress))
                throw new InvalidOperationException($"ÖKC cihazı ({device.SerialNumber}) için IP adresi tanımlı değil.");

            var port = device.Port ?? 4444; // Toshiba 6145 default port

            // Marka bazlı driver seçimi
            var brand = device.Brand?.ToUpperInvariant() ?? "";
            return brand switch
            {
                "TOSHIBA" or "TOSHIBA 6145" or "6145" =>
                    new ToshibaOkcDriver(device.IpAddress, port, loggerFactory.CreateLogger<ToshibaOkcDriver>()),

                // Gelecekte eklenecek markalar:
                // "INGENICO" => new IngenicoOkcDriver(device.IpAddress, port, ...),
                // "PROFILO" or "HUGIN" => new ProfiloOkcDriver(device.IpAddress, port, ...),

                _ => new ToshibaOkcDriver(device.IpAddress, port, loggerFactory.CreateLogger<ToshibaOkcDriver>())
            };
        }

        // Serial bağlantı — gelecekte eklenecek
        throw new NotSupportedException($"Bağlantı tipi desteklenmiyor: {device.ConnectionType}");
    }
}
