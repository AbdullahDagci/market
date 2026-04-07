using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities;

public class CustomerCard : BaseEntity
{
    public string CardNumber { get; set; } = string.Empty;
    public Guid CardCategoryId { get; set; }
    public Guid? CustomerId { get; set; }
    public decimal Balance { get; set; }
    public CardStatus Status { get; set; } = CardStatus.Active;
    public DateTime? ActivatedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }

    public CardCategory CardCategory { get; set; } = null!;
    public Customer? Customer { get; set; }
    public ICollection<CardTransaction> Transactions { get; set; } = [];
}
