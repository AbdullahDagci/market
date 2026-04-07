using ERP.Application.Features.Catalog.DTOs;
using ERP.Application.Features.Catalog.Validators;
using ERP.Domain.Catalog.Enums;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class CreateProductValidatorTests
{
    private readonly CreateProductValidator _validator = new();

    private static CreateProductRequest ValidRequest() => new(
        Name: "Test Product",
        Description: "Desc",
        ProductType: ProductType.Standard,
        CategoryId: Guid.NewGuid(),
        BrandId: null,
        PrimaryUnitId: Guid.NewGuid(),
        TaxProfileId: null);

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
        var request = ValidRequest() with { Name = new string('a', 301) };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void Description_TooLong_ShouldHaveError()
    {
        var request = ValidRequest() with { Description = new string('a', 2001) };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Description);
    }

    [Fact]
    public void ProductType_Invalid_ShouldHaveError()
    {
        var request = ValidRequest() with { ProductType = (ProductType)999 };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.ProductType);
    }

    [Fact]
    public void CategoryId_Empty_ShouldHaveError()
    {
        var request = ValidRequest() with { CategoryId = Guid.Empty };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.CategoryId);
    }

    [Fact]
    public void PrimaryUnitId_Empty_ShouldHaveError()
    {
        var request = ValidRequest() with { PrimaryUnitId = Guid.Empty };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.PrimaryUnitId);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var result = _validator.TestValidate(ValidRequest());
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class CreateCategoryValidatorTests
{
    private readonly CreateCategoryValidator _validator = new();

    [Fact]
    public void Name_Empty_ShouldHaveError()
    {
        var request = new CreateCategoryRequest("", null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void Name_TooLong_ShouldHaveError()
    {
        var request = new CreateCategoryRequest(new string('a', 201), null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new CreateCategoryRequest("Electronics", null, 0, true);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}
