using ERP.Domain.Features.Finance.Enums;

namespace ERP.Application.Features.Finance.DTOs;

public record CashTransactionDto(Guid Id, Guid StoreId, CashTransactionType Type, decimal Amount, string? Description, Guid? CashSessionId, DateTime TransactionDate);
public record CreateCashTransactionRequest(Guid StoreId, CashTransactionType Type, decimal Amount, string? Description, Guid? CashSessionId);

public class CashTransactionFilterRequest : ERP.Application.Common.PagedRequest
{
    public Guid? StoreId { get; set; }
    public CashTransactionType? Type { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
