namespace ERP.Application.Features.Suppliers.DTOs;

public record PerformanceScoreResponse(
    Guid Id,
    string Period,
    decimal DeliveryOnTimeRate,
    decimal QuantityAccuracyRate,
    decimal QualityScore,
    decimal PriceCompetitivenessScore,
    decimal OverallScore,
    DateTime EvaluatedAt);

public record PerformanceLogResponse(
    Guid Id,
    string EventType,
    string? ReferenceDocumentType,
    Guid? ReferenceDocumentId,
    string? Notes,
    DateTime CreatedAt);

public record SupplierRankingResponse(
    Guid SupplierId,
    string SupplierCode,
    string SupplierName,
    decimal OverallScore,
    decimal DeliveryOnTimeRate,
    decimal QualityScore,
    string LatestPeriod);

public record SupplierSuggestionResponse(
    Guid SupplierId,
    string SupplierCode,
    string SupplierName,
    decimal? ContractPrice,
    decimal? LastQuotePrice,
    decimal PerformanceScore,
    decimal AvgDeliveryDays,
    string Reason);

public record RecalculatePerformanceRequest(string Period);
