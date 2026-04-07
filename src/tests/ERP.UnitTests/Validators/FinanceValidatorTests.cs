using ERP.Application.Features.Finance.DTOs;
using ERP.Application.Features.Finance.Validators;
using ERP.Domain.Features.Finance.Enums;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class CreateCurrentAccountValidatorTests
{
    private readonly CreateCurrentAccountValidator _validator = new();

    [Fact]
    public void Code_Empty_ShouldHaveError()
    {
        var request = new CreateCurrentAccountRequest("", "Account", AccountType.Customer, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Code);
    }

    [Fact]
    public void Code_TooLong_ShouldHaveError()
    {
        var request = new CreateCurrentAccountRequest(new string('a', 21), "Account", AccountType.Customer, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Code);
    }

    [Fact]
    public void Name_Empty_ShouldHaveError()
    {
        var request = new CreateCurrentAccountRequest("CA01", "", AccountType.Customer, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void Name_TooLong_ShouldHaveError()
    {
        var request = new CreateCurrentAccountRequest("CA01", new string('a', 201), AccountType.Customer, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void AccountType_Invalid_ShouldHaveError()
    {
        var request = new CreateCurrentAccountRequest("CA01", "Account", (AccountType)999, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.AccountType);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new CreateCurrentAccountRequest("CA01", "Test Account", AccountType.Supplier, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class AddTransactionValidatorTests
{
    private readonly AddTransactionValidator _validator = new();

    [Fact]
    public void TransactionType_Invalid_ShouldHaveError()
    {
        var request = new AddTransactionRequest((TransactionType)999, 100, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.TransactionType);
    }

    [Fact]
    public void Amount_Zero_ShouldHaveError()
    {
        var request = new AddTransactionRequest(TransactionType.Debit, 0, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Amount);
    }

    [Fact]
    public void Amount_Negative_ShouldHaveError()
    {
        var request = new AddTransactionRequest(TransactionType.Credit, -50, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Amount);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new AddTransactionRequest(TransactionType.Debit, 100.50m, null, null, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}
