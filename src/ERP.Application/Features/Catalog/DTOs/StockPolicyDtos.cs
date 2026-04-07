using ERP.Domain.Catalog.Enums;

namespace ERP.Application.Features.Catalog.DTOs;

public record StockPolicyDto(
    Guid Id, string CostingMethod, bool LotTrackingRequired, bool ExpiryTrackingRequired,
    bool NegativeStockAllowed, decimal MinStockLevel, decimal MaxStockLevel,
    decimal ReorderPoint, decimal ReorderQuantity, int ShelfLifeDays,
    int ShelfLifeWarningDays, string ExpiryAction, int LeadTimeDays);

public record UpdateStockPolicyRequest(
    CostingMethod CostingMethod, bool LotTrackingRequired, bool ExpiryTrackingRequired,
    bool NegativeStockAllowed, decimal MinStockLevel, decimal MaxStockLevel,
    decimal ReorderPoint, decimal ReorderQuantity, int ShelfLifeDays,
    int ShelfLifeWarningDays, ExpiryAction ExpiryAction, int LeadTimeDays);
