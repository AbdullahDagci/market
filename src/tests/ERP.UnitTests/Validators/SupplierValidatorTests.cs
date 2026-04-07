using ERP.Application.Features.Suppliers.DTOs;
using ERP.Application.Features.Suppliers.Validators;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class CreateSupplierRequestValidatorTests
{
    private readonly CreateSupplierRequestValidator _validator = new();

    private static CreateSupplierRequest ValidRequest() => new(
        Code: "S001",
        Name: "Test Supplier",
        TaxNumber: null,
        TaxOffice: null);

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
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var result = _validator.TestValidate(ValidRequest());
        result.ShouldNotHaveAnyValidationErrors();
    }
}
