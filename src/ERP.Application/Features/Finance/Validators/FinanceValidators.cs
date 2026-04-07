using ERP.Application.Features.Finance.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Finance.Validators;

public class CreateCurrentAccountValidator : AbstractValidator<CreateCurrentAccountRequest>
{
    public CreateCurrentAccountValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.AccountType).IsInEnum();
    }
}

public class AddTransactionValidator : AbstractValidator<AddTransactionRequest>
{
    public AddTransactionValidator()
    {
        RuleFor(x => x.TransactionType).IsInEnum();
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}

public class CreateBankAccountValidator : AbstractValidator<CreateBankAccountRequest>
{
    public CreateBankAccountValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.BankName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.IBAN).MaximumLength(34);
    }
}

public class CreateBankTransactionValidator : AbstractValidator<CreateBankTransactionRequest>
{
    public CreateBankTransactionValidator()
    {
        RuleFor(x => x.Type).IsInEnum();
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}

public class CreateCashTransactionValidator : AbstractValidator<CreateCashTransactionRequest>
{
    public CreateCashTransactionValidator()
    {
        RuleFor(x => x.StoreId).NotEmpty();
        RuleFor(x => x.Type).IsInEnum();
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}
