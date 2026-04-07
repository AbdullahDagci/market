using ERP.Application.Features.Pricing.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Pricing.Validators;

public class CreateCouponValidator : AbstractValidator<CreateCouponRequest>
{
    public CreateCouponValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Description).MaximumLength(500).When(x => x.Description is not null);
        RuleFor(x => x.CouponType).IsInEnum();
        RuleFor(x => x.DiscountValue).GreaterThan(0);
        RuleFor(x => x.MaxDiscountAmount).GreaterThan(0).When(x => x.MaxDiscountAmount.HasValue);
        RuleFor(x => x.MinCartTotal).GreaterThanOrEqualTo(0).When(x => x.MinCartTotal.HasValue);
        RuleFor(x => x.UsageType).IsInEnum();
        RuleFor(x => x.MaxUsageCount).GreaterThan(0).When(x => x.MaxUsageCount.HasValue);
        RuleFor(x => x.MaxUsagePerCustomer).GreaterThan(0).When(x => x.MaxUsagePerCustomer.HasValue);
        RuleFor(x => x.StartDate).NotEmpty();
        RuleFor(x => x.EndDate).GreaterThan(x => x.StartDate);
    }
}

public class UpdateCouponValidator : AbstractValidator<UpdateCouponRequest>
{
    public UpdateCouponValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Description).MaximumLength(500).When(x => x.Description is not null);
        RuleFor(x => x.DiscountValue).GreaterThan(0);
        RuleFor(x => x.MaxDiscountAmount).GreaterThan(0).When(x => x.MaxDiscountAmount.HasValue);
        RuleFor(x => x.MinCartTotal).GreaterThanOrEqualTo(0).When(x => x.MinCartTotal.HasValue);
        RuleFor(x => x.MaxUsageCount).GreaterThan(0).When(x => x.MaxUsageCount.HasValue);
        RuleFor(x => x.MaxUsagePerCustomer).GreaterThan(0).When(x => x.MaxUsagePerCustomer.HasValue);
        RuleFor(x => x.StartDate).NotEmpty();
        RuleFor(x => x.EndDate).GreaterThan(x => x.StartDate);
    }
}

public class ValidateCouponRequestValidator : AbstractValidator<ValidateCouponRequest>
{
    public ValidateCouponRequestValidator()
    {
        RuleFor(x => x.CouponCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.StoreId).NotEmpty();
        RuleFor(x => x.CartTotal).GreaterThanOrEqualTo(0);
    }
}

public class ApplyCouponRequestValidator : AbstractValidator<ApplyCouponRequest>
{
    public ApplyCouponRequestValidator()
    {
        RuleFor(x => x.CouponCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.SaleId).NotEmpty();
    }
}
