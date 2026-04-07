using ERP.Domain.Common;
using ERP.Domain.Features.Finance.Enums;

namespace ERP.Domain.Features.Finance.Entities;

public class CashTransaction : BaseEntity
{
    public Guid StoreId { get; set; }
    public CashTransactionType Type { get; set; }
    public decimal Amount { get; set; }
    public string? Description { get; set; }
    public Guid? CashSessionId { get; set; }
    public DateTime TransactionDate { get; set; }
}
