using ERP.Application.Features.Customers.DTOs;
using ERP.Application.Features.Customers.Validators;
using ERP.Domain.Enums;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class CreateCustomerRequestValidatorTests
{
    private readonly CreateCustomerRequestValidator _validator = new();

    private static CreateCustomerRequest ValidRequest() => new(
        Code: "C001",
        Name: "Test Customer",
        CustomerType: CustomerType.Individual,
        Phone: null,
        Email: null,
        TaxNumber: null,
        TaxOffice: null,
        Notes: null);

    [Fact]
    public void Code_Empty_ShouldHaveError()
    {
        var request = ValidRequest() with { Code = "" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Code);
    }

    [Fact]
    public void Code_TooLong_ShouldHaveError()
    {
        var request = ValidRequest() with { Code = new string('a', 21) };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Code);
    }

    [Fact]
    public void Name_Empty_ShouldHaveError()
    {
        var request = ValidRequest() with { Name = "" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void Name_TooLong_ShouldHaveError()
    {
        var request = ValidRequest() with { Name = new string('a', 201) };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void CustomerType_Invalid_ShouldHaveError()
    {
        var request = ValidRequest() with { CustomerType = (CustomerType)999 };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.CustomerType);
    }

    [Fact]
    public void Email_InvalidFormat_ShouldHaveError()
    {
        var request = ValidRequest() with { Email = "notanemail" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Email);
    }

    [Fact]
    public void Email_Null_ShouldNotHaveError()
    {
        var request = ValidRequest() with { Email = null };
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveValidationErrorFor(x => x.Email);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var result = _validator.TestValidate(ValidRequest());
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class UpdateCustomerRequestValidatorTests
{
    private readonly UpdateCustomerRequestValidator _validator = new();

    [Fact]
    public void Name_Empty_ShouldHaveError()
    {
        var request = new UpdateCustomerRequest("", CustomerType.Individual, null, null, null, null, null, true);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new UpdateCustomerRequest("Customer", CustomerType.Corporate, null, null, null, null, null, true);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}
