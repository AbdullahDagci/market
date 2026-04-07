using ERP.Domain.Features.Finance.Enums;

namespace ERP.Application.Features.Finance.DTOs;

public record BankAccountDto(Guid Id, string Name, string BankName, string? AccountNumber, string? IBAN, string? Currency, decimal Balance, bool IsActive);
public record CreateBankAccountRequest(string Name, string BankName, string? AccountNumber, string? IBAN, string? Currency);
public record UpdateBankAccountRequest(string Name, string BankName, string? AccountNumber, string? IBAN, string? Currency, bool IsActive);

public record BankTransactionDto(Guid Id, Guid BankAccountId, BankTransactionType Type, decimal Amount, string? Description, string? DocumentRef, DateTime TransactionDate, decimal RunningBalance);
public record CreateBankTransactionRequest(BankTransactionType Type, decimal Amount, string? Description, string? DocumentRef, DateTime? TransactionDate);
