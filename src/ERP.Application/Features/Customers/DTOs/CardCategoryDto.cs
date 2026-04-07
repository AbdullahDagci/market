namespace ERP.Application.Features.Customers.DTOs;

public record CardCategoryResponse(
    Guid Id,
    string Name,
    string? Color,
    decimal DiscountRate,
    bool IsLoadable,
    decimal? MinLoadAmount,
    decimal? MaxLoadAmount,
    decimal? MaxBalance,
    int? ValidityMonths);

public record CreateCardCategoryRequest(
    string Name,
    string? Color,
    decimal DiscountRate,
    bool IsLoadable,
    decimal? MinLoadAmount,
    decimal? MaxLoadAmount,
    decimal? MaxBalance,
    int? ValidityMonths);

public record UpdateCardCategoryRequest(
    string Name,
    string? Color,
    decimal DiscountRate,
    bool IsLoadable,
    decimal? MinLoadAmount,
    decimal? MaxLoadAmount,
    decimal? MaxBalance,
    int? ValidityMonths);
