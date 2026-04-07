using Microsoft.AspNetCore.RateLimiting;
using ERP.Application.Common;
using ERP.Application.Features.Suppliers.DTOs;
using ERP.Application.Features.Suppliers.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers;

[ApiController]
[EnableRateLimiting("api")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class SuppliersController(ISupplierService supplierService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<SupplierListResponse>>> GetAll([FromQuery] PagedRequest request, CancellationToken ct)
        => Ok(await supplierService.GetAllAsync(request, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<SupplierResponse>> GetById(Guid id, CancellationToken ct)
        => Ok(await supplierService.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<ActionResult<SupplierResponse>> Create(CreateSupplierRequest request, CancellationToken ct)
    {
        var result = await supplierService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<SupplierResponse>> Update(Guid id, UpdateSupplierRequest request, CancellationToken ct)
        => Ok(await supplierService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await supplierService.DeleteAsync(id, ct);
        return NoContent();
    }

    // Contacts
    [HttpPost("{supplierId:guid}/contacts")]
    public async Task<ActionResult<SupplierContactResponse>> AddContact(Guid supplierId, CreateSupplierContactRequest request, CancellationToken ct)
        => Created("", await supplierService.AddContactAsync(supplierId, request, ct));

    [HttpPut("{supplierId:guid}/contacts/{contactId:guid}")]
    public async Task<ActionResult<SupplierContactResponse>> UpdateContact(Guid supplierId, Guid contactId, UpdateSupplierContactRequest request, CancellationToken ct)
        => Ok(await supplierService.UpdateContactAsync(supplierId, contactId, request, ct));

    [HttpDelete("{supplierId:guid}/contacts/{contactId:guid}")]
    public async Task<IActionResult> DeleteContact(Guid supplierId, Guid contactId, CancellationToken ct)
    {
        await supplierService.DeleteContactAsync(supplierId, contactId, ct);
        return NoContent();
    }

    // Addresses
    [HttpPost("{supplierId:guid}/addresses")]
    public async Task<ActionResult<SupplierAddressResponse>> AddAddress(Guid supplierId, CreateSupplierAddressRequest request, CancellationToken ct)
        => Created("", await supplierService.AddAddressAsync(supplierId, request, ct));

    [HttpPut("{supplierId:guid}/addresses/{addressId:guid}")]
    public async Task<ActionResult<SupplierAddressResponse>> UpdateAddress(Guid supplierId, Guid addressId, UpdateSupplierAddressRequest request, CancellationToken ct)
        => Ok(await supplierService.UpdateAddressAsync(supplierId, addressId, request, ct));

    [HttpDelete("{supplierId:guid}/addresses/{addressId:guid}")]
    public async Task<IActionResult> DeleteAddress(Guid supplierId, Guid addressId, CancellationToken ct)
    {
        await supplierService.DeleteAddressAsync(supplierId, addressId, ct);
        return NoContent();
    }

    // Payment Terms
    [HttpPost("{supplierId:guid}/payment-terms")]
    public async Task<ActionResult<SupplierPaymentTermResponse>> AddPaymentTerm(Guid supplierId, CreateSupplierPaymentTermRequest request, CancellationToken ct)
        => Created("", await supplierService.AddPaymentTermAsync(supplierId, request, ct));

    [HttpPut("{supplierId:guid}/payment-terms/{termId:guid}")]
    public async Task<ActionResult<SupplierPaymentTermResponse>> UpdatePaymentTerm(Guid supplierId, Guid termId, UpdateSupplierPaymentTermRequest request, CancellationToken ct)
        => Ok(await supplierService.UpdatePaymentTermAsync(supplierId, termId, request, ct));

    [HttpDelete("{supplierId:guid}/payment-terms/{termId:guid}")]
    public async Task<IActionResult> DeletePaymentTerm(Guid supplierId, Guid termId, CancellationToken ct)
    {
        await supplierService.DeletePaymentTermAsync(supplierId, termId, ct);
        return NoContent();
    }
}
