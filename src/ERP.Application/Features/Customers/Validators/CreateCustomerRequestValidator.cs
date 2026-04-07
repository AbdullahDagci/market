using ERP.Application.Features.Customers.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Customers.Validators;

public class CreateCustomerRequestValidator : AbstractValidator<CreateCustomerRequest>
{
    public CreateCustomerRequestValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.CustomerType).IsInEnum();
        RuleFor(x => x.Phone).MaximumLength(20);
        RuleFor(x => x.Email).MaximumLength(200).EmailAddress().When(x => !string.IsNullOrEmpty(x.Email));
        RuleFor(x => x.TaxNumber).MaximumLength(20);
        RuleFor(x => x.TaxOffice).MaximumLength(100);
    }
}

public class UpdateCustomerRequestValidator : AbstractValidator<UpdateCustomerRequest>
{
    public UpdateCustomerRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.CustomerType).IsInEnum();
        RuleFor(x => x.Phone).MaximumLength(20);
        RuleFor(x => x.Email).MaximumLength(200).EmailAddress().When(x => !string.IsNullOrEmpty(x.Email));
        RuleFor(x => x.TaxNumber).MaximumLength(20);
        RuleFor(x => x.TaxOffice).MaximumLength(100);
    }
}

public class CreateCustomerAddressRequestValidator : AbstractValidator<CreateCustomerAddressRequest>
{
    public CreateCustomerAddressRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
        RuleFor(x => x.AddressLine).NotEmpty().MaximumLength(500);
        RuleFor(x => x.City).NotEmpty().MaximumLength(100);
        RuleFor(x => x.District).MaximumLength(100);
        RuleFor(x => x.PostalCode).MaximumLength(10);
    }
}

public class CreateCardCategoryRequestValidator : AbstractValidator<CreateCardCategoryRequest>
{
    public CreateCardCategoryRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.DiscountRate).InclusiveBetween(0, 100);
        RuleFor(x => x.MinLoadAmount).GreaterThan(0).When(x => x.MinLoadAmount.HasValue);
        RuleFor(x => x.MaxLoadAmount).GreaterThan(0).When(x => x.MaxLoadAmount.HasValue);
        RuleFor(x => x.MaxBalance).GreaterThan(0).When(x => x.MaxBalance.HasValue);
        RuleFor(x => x.ValidityMonths).GreaterThan(0).When(x => x.ValidityMonths.HasValue);
    }
}

public class CreateCardRequestValidator : AbstractValidator<CreateCardRequest>
{
    public CreateCardRequestValidator()
    {
        RuleFor(x => x.CardNumber).NotEmpty().MaximumLength(20);
        RuleFor(x => x.CardCategoryId).NotEmpty();
    }
}

public class BulkCreateCardRequestValidator : AbstractValidator<BulkCreateCardRequest>
{
    public BulkCreateCardRequestValidator()
    {
        RuleFor(x => x.CardCategoryId).NotEmpty();
        RuleFor(x => x.Prefix).NotEmpty().MaximumLength(10);
        RuleFor(x => x.Count).InclusiveBetween(1, 1000);
    }
}

public class LoadCardRequestValidator : AbstractValidator<LoadCardRequest>
{
    public LoadCardRequestValidator()
    {
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}

public class TransferCardRequestValidator : AbstractValidator<TransferCardRequest>
{
    public TransferCardRequestValidator()
    {
        RuleFor(x => x.TargetCardId).NotEmpty();
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}
