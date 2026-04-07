using ERP.Application.Features.Catalog.DTOs;

namespace ERP.Application.Features.Catalog.Services;

public interface IVariantAttributeService
{
    Task<List<VariantAttributeDto>> GetAllAsync(CancellationToken ct = default);
    Task<VariantAttributeDto> CreateAsync(CreateVariantAttributeRequest request, CancellationToken ct = default);
    Task<VariantAttributeValueDto> AddValueAsync(Guid attributeId, CreateVariantAttributeValueRequest request, CancellationToken ct = default);
}
