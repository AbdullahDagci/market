using ERP.Domain.Features.Finance.Enums;

namespace ERP.Application.Features.Finance.DTOs;

public record CurrentAccountDto(Guid Id, string Code, string Name, AccountType AccountType, Guid? EntityId, decimal Balance, string? Phone, string? Email, string? Notes);
public record CreateCurrentAccountRequest(string Code, string Name, AccountType AccountType, Guid? EntityId, string? Phone, string? Email, string? Notes);
public record UpdateCurrentAccountRequest(string Name, string? Phone, string? Email, string? Notes);

public record CurrentAccountTransactionDto(Guid Id, Guid AccountId, TransactionType TransactionType, decimal Amount, string? DocumentType, Guid? DocumentId, string? Description, DateTime TransactionDate, decimal RunningBalance);
public record AddTransactionRequest(TransactionType TransactionType, decimal Amount, string? DocumentType, Guid? DocumentId, string? Description, DateTime? TransactionDate);

public record AccountStatementRequest
{
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}
