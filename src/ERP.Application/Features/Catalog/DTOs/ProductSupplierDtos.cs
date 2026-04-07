namespace ERP.Application.Features.Catalog.DTOs;

public record ProductSupplierDto(Guid Id, Guid SupplierId, string SupplierName, string? SupplierProductCode, int LeadTimeDays, decimal MinOrderQuantity, decimal LastPurchasePrice, bool IsPreferred);
public record CreateProductSupplierRequest(Guid SupplierId, string? SupplierProductCode, int LeadTimeDays = 0, decimal MinOrderQuantity = 0, decimal LastPurchasePrice = 0, bool IsPreferred = false);
public record UpdateProductSupplierRequest(string? SupplierProductCode, int LeadTimeDays = 0, decimal MinOrderQuantity = 0, decimal LastPurchasePrice = 0, bool IsPreferred = false);
