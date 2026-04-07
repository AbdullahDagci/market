using ERP.Application.Features.Pricing.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Pricing.Validators;

public class CreatePriceListValidator : AbstractValidator<CreatePriceListRequest>
{
    public CreatePriceListValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
    }
}

public class CreatePriceListItemValidator : AbstractValidator<CreatePriceListItemRequest>
{
    public CreatePriceListItemValidator()
    {
        RuleFor(x => x.ProductId).NotEmpty();
        RuleFor(x => x.UnitPrice).GreaterThan(0);
        RuleFor(x => x.MinPrice).GreaterThan(0).When(x => x.MinPrice.HasValue);
        RuleFor(x => x.EffectiveFrom).NotEmpty();
    }
}

public class CreateStorePriceOverrideValidator : AbstractValidator<CreateStorePriceOverrideRequest>
{
    public CreateStorePriceOverrideValidator()
    {
        RuleFor(x => x.StoreId).NotEmpty();
        RuleFor(x => x.ProductId).NotEmpty();
        RuleFor(x => x.OverridePrice).GreaterThan(0);
        RuleFor(x => x.EffectiveFrom).NotEmpty();
    }
}

public class CreatePromotionValidator : AbstractValidator<CreatePromotionRequest>
{
    public CreatePromotionValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Type).IsInEnum();
        RuleFor(x => x.StartDate).NotEmpty();
        RuleFor(x => x.EndDate).GreaterThan(x => x.StartDate);
    }
}

public class CreatePromotionRuleValidator : AbstractValidator<CreatePromotionRuleRequest>
{
    public CreatePromotionRuleValidator()
    {
        RuleFor(x => x.DiscountPercent).InclusiveBetween(0, 100).When(x => x.DiscountPercent.HasValue);
        RuleFor(x => x.DiscountAmount).GreaterThan(0).When(x => x.DiscountAmount.HasValue);
        RuleFor(x => x.BuyQuantity).GreaterThan(0).When(x => x.BuyQuantity.HasValue);
        RuleFor(x => x.GetQuantity).GreaterThan(0).When(x => x.GetQuantity.HasValue);
    }
}
