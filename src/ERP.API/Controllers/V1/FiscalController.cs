using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/fiscal")]
[ApiController]
[Authorize]
public class FiscalController : ControllerBase
{
    [HttpGet("status")]
    public IActionResult GetStatus() =>
        Ok(new { connected = false, deviceName = "Stub ÖKC", message = "ÖKC cihazı bağlı değil" });

    [HttpPost("sale-receipt")]
    public IActionResult PrintSaleReceipt([FromBody] object request) =>
        Ok(new { success = true, receiptNumber = $"FR-{DateTime.UtcNow:yyyyMMdd}-0001" });

    [HttpPost("return-receipt")]
    public IActionResult PrintReturnReceipt([FromBody] object request) =>
        Ok(new { success = true, receiptNumber = $"IR-{DateTime.UtcNow:yyyyMMdd}-0001" });

    [HttpPost("z-report")]
    public IActionResult PrintZReport([FromBody] object request) =>
        Ok(new { success = true, reportNumber = $"Z-{DateTime.UtcNow:yyyyMMdd}-001" });

    [HttpPost("x-report")]
    public IActionResult PrintXReport([FromBody] object request) =>
        Ok(new { success = true, reportNumber = $"X-{DateTime.UtcNow:yyyyMMdd}-001" });
}
