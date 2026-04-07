using ERP.Application.Features.Counting.DTOs;
using ERP.Application.Features.Counting.Validators;
using ERP.Domain.Features.Counting.Enums;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class CreateStockCountValidatorTests
{
    private readonly CreateStockCountValidator _validator = new();

    [Fact]
    public void LocationId_Empty_ShouldHaveError()
    {
        var request = new CreateStockCountRequest(Guid.Empty, CountType.Full, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.LocationId);
    }

    [Fact]
    public void CountType_Invalid_ShouldHaveError()
    {
        var request = new CreateStockCountRequest(Guid.NewGuid(), (CountType)999, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.CountType);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new CreateStockCountRequest(Guid.NewGuid(), CountType.Full, null);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class AddStockCountItemValidatorTests
{
    private readonly AddStockCountItemValidator _validator = new();

    [Fact]
    public void ProductId_Empty_ShouldHaveError()
    {
        var request = new AddStockCountItemRequest(Guid.Empty, null, 10, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.ProductId);
    }

    [Fact]
    public void CountedQuantity_Negative_ShouldHaveError()
    {
        var request = new AddStockCountItemRequest(Guid.NewGuid(), null, -1, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.CountedQuantity);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new AddStockCountItemRequest(Guid.NewGuid(), null, 5, null);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}
