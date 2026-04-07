using ERP.Application.Features.Suppliers.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Suppliers.Validators;

public class CreateSupplierRequestValidator : AbstractValidator<CreateSupplierRequest>
{
    public CreateSupplierRequestValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.TaxNumber).MaximumLength(20);
        RuleFor(x => x.TaxOffice).MaximumLength(100);
    }
}

public class UpdateSupplierRequestValidator : AbstractValidator<UpdateSupplierRequest>
{
    public UpdateSupplierRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.TaxNumber).MaximumLength(20);
        RuleFor(x => x.TaxOffice).MaximumLength(100);
    }
}

public class CreateSupplierContactRequestValidator : AbstractValidator<CreateSupplierContactRequest>
{
    public CreateSupplierContactRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Phone).MaximumLength(20);
        RuleFor(x => x.Email).MaximumLength(200).EmailAddress().When(x => !string.IsNullOrEmpty(x.Email));
    }
}

public class CreateSupplierAddressRequestValidator : AbstractValidator<CreateSupplierAddressRequest>
{
    public CreateSupplierAddressRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
        RuleFor(x => x.AddressLine).NotEmpty().MaximumLength(500);
        RuleFor(x => x.City).NotEmpty().MaximumLength(100);
        RuleFor(x => x.District).MaximumLength(100);
    }
}

public class CreateSupplierPaymentTermRequestValidator : AbstractValidator<CreateSupplierPaymentTermRequest>
{
    public CreateSupplierPaymentTermRequestValidator()
    {
        RuleFor(x => x.DayCount).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Description).MaximumLength(200);
    }
}
