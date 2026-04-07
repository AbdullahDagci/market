using Asp.Versioning;
using ERP.Application.Features.SystemAudit.DTOs;
using ERP.Application.Features.SystemAudit.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Features.SystemAudit.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/system-settings")]
[ApiController]
[Authorize]
public class SystemSettingsController(ISystemSettingService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await service.GetAllAsync(ct));

    [HttpGet("{key}")]
    public async Task<IActionResult> GetByKey(string key, CancellationToken ct)
    {
        var result = await service.GetByKeyAsync(key, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("category/{category}")]
    public async Task<IActionResult> GetByCategory(string category, CancellationToken ct)
        => Ok(await service.GetByCategoryAsync(category, ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSystemSettingRequest request, CancellationToken ct)
        => Ok(await service.CreateAsync(request, ct));

    [HttpPut("{key}")]
    public async Task<IActionResult> Update(string key, [FromBody] UpdateSystemSettingRequest request, CancellationToken ct)
        => Ok(await service.UpdateAsync(key, request, ct));

    [HttpDelete("{key}")]
    public async Task<IActionResult> Delete(string key, CancellationToken ct)
    {
        await service.DeleteAsync(key, ct);
        return NoContent();
    }
}
