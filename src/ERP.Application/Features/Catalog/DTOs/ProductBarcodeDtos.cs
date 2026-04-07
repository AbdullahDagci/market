using ERP.Domain.Catalog.Enums;

namespace ERP.Application.Features.Catalog.DTOs;

public record ProductBarcodeDto(Guid Id, string Barcode, Guid? UnitId, string? UnitName, string BarcodeType, bool IsDefault, decimal Quantity);
public record CreateBarcodeRequest(string Barcode, Guid? UnitId, BarcodeType BarcodeType, bool IsDefault = false, decimal Quantity = 1);
