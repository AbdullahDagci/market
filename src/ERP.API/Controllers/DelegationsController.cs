using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/delegations")]
[Authorize]
public class DelegationsController : ControllerBase
{
    private readonly IDelegationService _delegationService;
    private readonly ICurrentUserService _currentUserService;

    public DelegationsController(IDelegationService delegationService, ICurrentUserService currentUserService)
    {
        _delegationService = delegationService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] PagedRequest request)
    {
        var result = await _delegationService.GetPagedAsync(request);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _delegationService.GetByIdAsync(id);
        if (result is null)
            return NotFound();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateDelegationRequest request)
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User not authenticated.");

        var result = await _delegationService.CreateAsync(request, userId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}/revoke")]
    public async Task<IActionResult> Revoke(Guid id)
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User not authenticated.");

        await _delegationService.RevokeAsync(id, userId);
        return NoContent();
    }

    [HttpGet("my-delegations")]
    public async Task<IActionResult> GetMyDelegations()
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User not authenticated.");

        var result = await _delegationService.GetMyDelegationsAsync(userId);
        return Ok(result);
    }

    [HttpGet("my-given")]
    public async Task<IActionResult> GetMyGiven()
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User not authenticated.");

        var result = await _delegationService.GetMyGivenAsync(userId);
        return Ok(result);
    }
}
