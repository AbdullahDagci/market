using ERP.Domain.Enums;

namespace ERP.Application.Features.Customers.DTOs;

public record CardResponse(
    Guid Id,
    string CardNumber,
    Guid CardCategoryId,
    string? CardCategoryName,
    Guid? CustomerId,
    string? CustomerName,
    decimal Balance,
    CardStatus Status,
    DateTime? ActivatedAt,
    DateTime? ExpiresAt);

public record CardListResponse(
    Guid Id,
    string CardNumber,
    string? CardCategoryName,
    string? CustomerName,
    decimal Balance,
    CardStatus Status);

public record CreateCardRequest(
    string CardNumber,
    Guid CardCategoryId,
    Guid? CustomerId);

public record BulkCreateCardRequest(
    Guid CardCategoryId,
    string Prefix,
    int Count);

public record LoadCardRequest(
    decimal Amount);

public record TransferCardRequest(
    Guid TargetCardId,
    decimal Amount);

public record CardTransactionResponse(
    Guid Id,
    CardTransactionType TransactionType,
    decimal Amount,
    string? ReferenceType,
    Guid? ReferenceId,
    decimal BalanceBefore,
    decimal BalanceAfter,
    DateTime CreatedAt);
