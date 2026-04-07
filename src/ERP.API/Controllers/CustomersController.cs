using Microsoft.AspNetCore.RateLimiting;
using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;
using ERP.Application.Features.Customers.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class CustomersController(ICustomerService customerService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<CustomerListResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await customerService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CustomerResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await customerService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<CustomerResponse>> Create(CreateCustomerRequest request, CancellationToken ct)
    {
        var result = await customerService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CustomerResponse>> Update(Guid id, UpdateCustomerRequest request, CancellationToken ct)
        => Ok(await customerService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await customerService.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{customerId:guid}/addresses")]
    public async Task<ActionResult<CustomerAddressResponse>> AddAddress(Guid customerId, CreateCustomerAddressRequest request, CancellationToken ct)
        => Created("", await customerService.AddAddressAsync(customerId, request, ct));

    [HttpPut("{customerId:guid}/addresses/{addressId:guid}")]
    public async Task<ActionResult<CustomerAddressResponse>> UpdateAddress(Guid customerId, Guid addressId, UpdateCustomerAddressRequest request, CancellationToken ct)
        => Ok(await customerService.UpdateAddressAsync(customerId, addressId, request, ct));

    [HttpDelete("{customerId:guid}/addresses/{addressId:guid}")]
    public async Task<IActionResult> DeleteAddress(Guid customerId, Guid addressId, CancellationToken ct)
    {
        await customerService.DeleteAddressAsync(customerId, addressId, ct);
        return NoContent();
    }
}
