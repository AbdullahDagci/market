using ERP.Application.Common;
using ERP.Application.Features.Customers.DTOs;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERP.Application.Features.Customers.Services;

public class CardService(DbContext dbContext) : ICardService
{
    private DbSet<CustomerCard> Cards => dbContext.Set<CustomerCard>();
    private DbSet<CardTransaction> Transactions => dbContext.Set<CardTransaction>();

    public async Task<CardResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await Cards
            .Include(c => c.CardCategory)
            .Include(c => c.Customer)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new KeyNotFoundException($"Card with id '{id}' not found.");

        return MapToResponse(entity);
    }

    public async Task<PagedResult<CardListResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = Cards.AsNoTracking()
            .Include(c => c.CardCategory)
            .Include(c => c.Customer)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(c => c.CardNumber.ToLower().Contains(search) ||
                                     (c.Customer != null && c.Customer.Name.ToLower().Contains(search)));
        }

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new CardListResponse(c.Id, c.CardNumber, c.CardCategory.Name,
                c.Customer != null ? c.Customer.Name : null, c.Balance, c.Status))
            .ToListAsync(ct);

        return new PagedResult<CardListResponse>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    public async Task<CardResponse> CreateAsync(CreateCardRequest request, CancellationToken ct = default)
    {
        if (await Cards.AnyAsync(c => c.CardNumber == request.CardNumber, ct))
            throw new InvalidOperationException($"Card with number '{request.CardNumber}' already exists.");

        var category = await dbContext.Set<CardCategory>().FindAsync([request.CardCategoryId], ct)
            ?? throw new KeyNotFoundException($"Card category with id '{request.CardCategoryId}' not found.");

        var entity = new CustomerCard
        {
            CardNumber = request.CardNumber,
            CardCategoryId = request.CardCategoryId,
            CustomerId = request.CustomerId,
            ActivatedAt = DateTime.UtcNow,
            ExpiresAt = category.ValidityMonths.HasValue
                ? DateTime.UtcNow.AddMonths(category.ValidityMonths.Value)
                : null
        };

        Cards.Add(entity);
        await dbContext.SaveChangesAsync(ct);

        return await GetByIdAsync(entity.Id, ct);
    }

    public async Task<List<CardResponse>> BulkCreateAsync(BulkCreateCardRequest request, CancellationToken ct = default)
    {
        var category = await dbContext.Set<CardCategory>().FindAsync([request.CardCategoryId], ct)
            ?? throw new KeyNotFoundException($"Card category with id '{request.CardCategoryId}' not found.");

        var cards = new List<CustomerCard>();
        var now = DateTime.UtcNow;

        for (int i = 0; i < request.Count; i++)
        {
            var cardNumber = $"{request.Prefix}{(i + 1):D6}";
            cards.Add(new CustomerCard
            {
                CardNumber = cardNumber,
                CardCategoryId = request.CardCategoryId,
                ActivatedAt = now,
                ExpiresAt = category.ValidityMonths.HasValue
                    ? now.AddMonths(category.ValidityMonths.Value)
                    : null
            });
        }

        Cards.AddRange(cards);
        await dbContext.SaveChangesAsync(ct);

        return cards.Select(c =>
        {
            c.CardCategory = category;
            return MapToResponse(c);
        }).ToList();
    }

    public async Task<CardTransactionResponse> LoadAsync(Guid cardId, LoadCardRequest request, CancellationToken ct = default)
    {
        var card = await Cards.Include(c => c.CardCategory)
            .FirstOrDefaultAsync(c => c.Id == cardId, ct)
            ?? throw new KeyNotFoundException($"Card with id '{cardId}' not found.");

        if (card.Status != CardStatus.Active)
            throw new InvalidOperationException("Card is not active.");

        if (!card.CardCategory.IsLoadable)
            throw new InvalidOperationException("This card category does not support loading.");

        if (card.CardCategory.MinLoadAmount.HasValue && request.Amount < card.CardCategory.MinLoadAmount.Value)
            throw new InvalidOperationException($"Minimum load amount is {card.CardCategory.MinLoadAmount.Value}.");

        if (card.CardCategory.MaxLoadAmount.HasValue && request.Amount > card.CardCategory.MaxLoadAmount.Value)
            throw new InvalidOperationException($"Maximum load amount is {card.CardCategory.MaxLoadAmount.Value}.");

        if (card.CardCategory.MaxBalance.HasValue && card.Balance + request.Amount > card.CardCategory.MaxBalance.Value)
            throw new InvalidOperationException($"Maximum balance of {card.CardCategory.MaxBalance.Value} would be exceeded.");

        var balanceBefore = card.Balance;
        card.Balance += request.Amount;

        var transaction = new CardTransaction
        {
            CardId = cardId,
            TransactionType = CardTransactionType.Load,
            Amount = request.Amount,
            BalanceBefore = balanceBefore,
            BalanceAfter = card.Balance
        };

        Transactions.Add(transaction);
        await dbContext.SaveChangesAsync(ct);
        return MapTransactionToResponse(transaction);
    }

    public async Task<CardTransactionResponse> TransferAsync(Guid sourceCardId, TransferCardRequest request, CancellationToken ct = default)
    {
        var sourceCard = await Cards.FindAsync([sourceCardId], ct)
            ?? throw new KeyNotFoundException($"Source card with id '{sourceCardId}' not found.");

        var targetCard = await Cards.FindAsync([request.TargetCardId], ct)
            ?? throw new KeyNotFoundException($"Target card with id '{request.TargetCardId}' not found.");

        if (sourceCard.Status != CardStatus.Active)
            throw new InvalidOperationException("Source card is not active.");

        if (targetCard.Status != CardStatus.Active)
            throw new InvalidOperationException("Target card is not active.");

        if (sourceCard.Balance < request.Amount)
            throw new InvalidOperationException("Insufficient balance.");

        var sourceBalanceBefore = sourceCard.Balance;
        var targetBalanceBefore = targetCard.Balance;

        sourceCard.Balance -= request.Amount;
        targetCard.Balance += request.Amount;

        var sourceTransaction = new CardTransaction
        {
            CardId = sourceCardId,
            TransactionType = CardTransactionType.Transfer,
            Amount = -request.Amount,
            ReferenceType = "Card",
            ReferenceId = request.TargetCardId,
            BalanceBefore = sourceBalanceBefore,
            BalanceAfter = sourceCard.Balance
        };

        var targetTransaction = new CardTransaction
        {
            CardId = request.TargetCardId,
            TransactionType = CardTransactionType.Transfer,
            Amount = request.Amount,
            ReferenceType = "Card",
            ReferenceId = sourceCardId,
            BalanceBefore = targetBalanceBefore,
            BalanceAfter = targetCard.Balance
        };

        Transactions.AddRange(sourceTransaction, targetTransaction);
        await dbContext.SaveChangesAsync(ct);
        return MapTransactionToResponse(sourceTransaction);
    }

    public async Task<List<CardTransactionResponse>> GetTransactionsAsync(Guid cardId, CancellationToken ct = default)
    {
        return await Transactions
            .Where(t => t.CardId == cardId)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new CardTransactionResponse(t.Id, t.TransactionType, t.Amount,
                t.ReferenceType, t.ReferenceId, t.BalanceBefore, t.BalanceAfter, t.CreatedAt))
            .ToListAsync(ct);
    }

    private static CardResponse MapToResponse(CustomerCard c) => new(
        c.Id, c.CardNumber, c.CardCategoryId, c.CardCategory?.Name,
        c.CustomerId, c.Customer?.Name, c.Balance, c.Status,
        c.ActivatedAt, c.ExpiresAt);

    private static CardTransactionResponse MapTransactionToResponse(CardTransaction t) => new(
        t.Id, t.TransactionType, t.Amount, t.ReferenceType,
        t.ReferenceId, t.BalanceBefore, t.BalanceAfter, t.CreatedAt);
}
