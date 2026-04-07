namespace ERP.Application.Features.Catalog.DTOs;

public record UnitConversionDto(Guid Id, Guid FromUnitId, string FromUnitName, Guid ToUnitId, string ToUnitName, decimal ConversionFactor);
public record CreateUnitConversionRequest(Guid FromUnitId, Guid ToUnitId, decimal ConversionFactor);
