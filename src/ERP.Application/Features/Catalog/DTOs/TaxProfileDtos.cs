namespace ERP.Application.Features.Catalog.DTOs;

public record TaxProfileDto(Guid Id, string Name, decimal TaxRate, string? Description);
public record CreateTaxProfileRequest(string Name, decimal TaxRate, string? Description);
public record UpdateTaxProfileRequest(string Name, decimal TaxRate, string? Description);
