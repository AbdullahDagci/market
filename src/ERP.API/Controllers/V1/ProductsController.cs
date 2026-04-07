using Microsoft.AspNetCore.RateLimiting;
using Asp.Versioning;
using ERP.Application.Common;
using ERP.Application.Features.Catalog.DTOs;
using ERP.Application.Features.Catalog.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers.V1;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/products")]
[ApiController]
[EnableRateLimiting("api")]
[Authorize]
public class ProductsController(IProductService productService) : ControllerBase
{
    // ── Product CRUD ──

    [HttpGet]
    public async Task<IActionResult> GetPaged(
        [FromQuery] PagedRequest request,
        [FromQuery] Guid? categoryId, [FromQuery] Guid? brandId,
        [FromQuery] string? productType, [FromQuery] Guid? tagId,
        CancellationToken ct)
        => Ok(await productService.GetPagedAsync(request, categoryId, brandId, productType, tagId, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await productService.GetByIdAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductRequest request, CancellationToken ct)
    {
        var result = await productService.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductRequest request, CancellationToken ct)
        => Ok(await productService.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await productService.DeleteAsync(id, ct);
        return NoContent();
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string? query, CancellationToken ct)
        => Ok(await productService.SearchLookupAsync(query, ct));

    [HttpGet("by-barcode/{barcode}")]
    public async Task<IActionResult> GetByBarcode(string barcode, CancellationToken ct)
    {
        var result = await productService.GetByBarcodeAsync(barcode, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> GetLookup([FromQuery] string? search, CancellationToken ct)
        => Ok(await productService.SearchLookupAsync(search, ct));

    // ── Stock Policy ──

    [HttpGet("{id:guid}/stock-policy")]
    public async Task<IActionResult> GetStockPolicy(Guid id, CancellationToken ct)
    {
        var result = await productService.GetStockPolicyAsync(id, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("{id:guid}/stock-policy")]
    public async Task<IActionResult> UpdateStockPolicy(Guid id, [FromBody] UpdateStockPolicyRequest request, CancellationToken ct)
        => Ok(await productService.UpdateStockPolicyAsync(id, request, ct));

    // ── Barcodes ──

    [HttpPost("{id:guid}/barcodes")]
    public async Task<IActionResult> AddBarcode(Guid id, [FromBody] CreateBarcodeRequest request, CancellationToken ct)
    {
        var result = await productService.AddBarcodeAsync(id, request, ct);
        return Created($"api/v1/products/{id}/barcodes/{result.Id}", result);
    }

    [HttpDelete("{id:guid}/barcodes/{barcodeId:guid}")]
    public async Task<IActionResult> RemoveBarcode(Guid id, Guid barcodeId, CancellationToken ct)
    {
        await productService.RemoveBarcodeAsync(id, barcodeId, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/barcodes/{barcodeId:guid}/set-default")]
    public async Task<IActionResult> SetDefaultBarcode(Guid id, Guid barcodeId, CancellationToken ct)
    {
        await productService.SetDefaultBarcodeAsync(id, barcodeId, ct);
        return NoContent();
    }

    // ── Unit Conversions ──

    [HttpPost("{id:guid}/unit-conversions")]
    public async Task<IActionResult> AddUnitConversion(Guid id, [FromBody] CreateUnitConversionRequest request, CancellationToken ct)
    {
        var result = await productService.AddUnitConversionAsync(id, request, ct);
        return Created($"api/v1/products/{id}/unit-conversions/{result.Id}", result);
    }

    [HttpDelete("{id:guid}/unit-conversions/{conversionId:guid}")]
    public async Task<IActionResult> RemoveUnitConversion(Guid id, Guid conversionId, CancellationToken ct)
    {
        await productService.RemoveUnitConversionAsync(id, conversionId, ct);
        return NoContent();
    }

    // ── Variants ──

    [HttpGet("{id:guid}/variants")]
    public async Task<IActionResult> GetVariants(Guid id, CancellationToken ct)
        => Ok(await productService.GetVariantsAsync(id, ct));

    [HttpPost("{id:guid}/variants")]
    public async Task<IActionResult> CreateVariant(Guid id, [FromBody] CreateVariantRequest request, CancellationToken ct)
    {
        var result = await productService.CreateVariantAsync(id, request, ct);
        return Created($"api/v1/products/{id}/variants/{result.Id}", result);
    }

    [HttpPut("{id:guid}/variants/{variantId:guid}")]
    public async Task<IActionResult> UpdateVariant(Guid id, Guid variantId, [FromBody] UpdateVariantRequest request, CancellationToken ct)
        => Ok(await productService.UpdateVariantAsync(id, variantId, request, ct));

    [HttpDelete("{id:guid}/variants/{variantId:guid}")]
    public async Task<IActionResult> DeleteVariant(Guid id, Guid variantId, CancellationToken ct)
    {
        await productService.DeleteVariantAsync(id, variantId, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/variants/{variantId:guid}/barcodes")]
    public async Task<IActionResult> AddVariantBarcode(Guid id, Guid variantId, [FromBody] CreateVariantBarcodeRequest request, CancellationToken ct)
    {
        var result = await productService.AddVariantBarcodeAsync(id, variantId, request, ct);
        return Created($"api/v1/products/{id}/variants/{variantId}/barcodes/{result.Id}", result);
    }

    // ── Bundle ──

    [HttpGet("{id:guid}/bundle")]
    public async Task<IActionResult> GetBundleLines(Guid id, CancellationToken ct)
        => Ok(await productService.GetBundleLinesAsync(id, ct));

    [HttpPost("{id:guid}/bundle/lines")]
    public async Task<IActionResult> AddBundleLine(Guid id, [FromBody] CreateBundleLineRequest request, CancellationToken ct)
    {
        var result = await productService.AddBundleLineAsync(id, request, ct);
        return Created($"api/v1/products/{id}/bundle/lines/{result.Id}", result);
    }

    [HttpPut("{id:guid}/bundle/lines/{lineId:guid}")]
    public async Task<IActionResult> UpdateBundleLine(Guid id, Guid lineId, [FromBody] UpdateBundleLineRequest request, CancellationToken ct)
        => Ok(await productService.UpdateBundleLineAsync(id, lineId, request, ct));

    [HttpDelete("{id:guid}/bundle/lines/{lineId:guid}")]
    public async Task<IActionResult> RemoveBundleLine(Guid id, Guid lineId, CancellationToken ct)
    {
        await productService.RemoveBundleLineAsync(id, lineId, ct);
        return NoContent();
    }

    // ── Suppliers ──

    [HttpGet("{id:guid}/suppliers")]
    public async Task<IActionResult> GetSuppliers(Guid id, CancellationToken ct)
        => Ok(await productService.GetSuppliersAsync(id, ct));

    [HttpPost("{id:guid}/suppliers")]
    public async Task<IActionResult> AddSupplier(Guid id, [FromBody] CreateProductSupplierRequest request, CancellationToken ct)
    {
        var result = await productService.AddSupplierAsync(id, request, ct);
        return Created($"api/v1/products/{id}/suppliers/{result.Id}", result);
    }

    [HttpPut("{id:guid}/suppliers/{supplierId:guid}")]
    public async Task<IActionResult> UpdateSupplier(Guid id, Guid supplierId, [FromBody] UpdateProductSupplierRequest request, CancellationToken ct)
        => Ok(await productService.UpdateSupplierAsync(id, supplierId, request, ct));

    [HttpDelete("{id:guid}/suppliers/{supplierId:guid}")]
    public async Task<IActionResult> RemoveSupplier(Guid id, Guid supplierId, CancellationToken ct)
    {
        await productService.RemoveSupplierAsync(id, supplierId, ct);
        return NoContent();
    }

    // ── Tags ──

    [HttpPut("{id:guid}/tags")]
    public async Task<IActionResult> AssignTags(Guid id, [FromBody] AssignProductTagsRequest request, CancellationToken ct)
    {
        await productService.AssignTagsAsync(id, request.TagIds, ct);
        return Ok();
    }

    // ── Images ──

    [HttpPost("{id:guid}/images")]
    public async Task<IActionResult> AddImage(Guid id, [FromBody] CreateProductImageRequest request, CancellationToken ct)
    {
        var result = await productService.AddImageAsync(id, request, ct);
        return Created($"api/v1/products/{id}/images/{result.Id}", result);
    }

    [HttpDelete("{id:guid}/images/{imageId:guid}")]
    public async Task<IActionResult> RemoveImage(Guid id, Guid imageId, CancellationToken ct)
    {
        await productService.RemoveImageAsync(id, imageId, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/images/{imageId:guid}/set-default")]
    public async Task<IActionResult> SetDefaultImage(Guid id, Guid imageId, CancellationToken ct)
    {
        await productService.SetDefaultImageAsync(id, imageId, ct);
        return NoContent();
    }
}
