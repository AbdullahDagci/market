using ERP.Application.Features.Waste.DTOs;
using ERP.Application.Features.Waste.Validators;
using ERP.Domain.Features.Waste.Enums;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class CreateWasteRecordValidatorTests
{
    private readonly CreateWasteRecordValidator _validator = new();

    [Fact]
    public void LocationId_Empty_ShouldHaveError()
    {
        var request = new CreateWasteRecordRequest(Guid.Empty, DateTime.UtcNow, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.LocationId);
    }

    [Fact]
    public void WasteDate_Default_ShouldHaveError()
    {
        var request = new CreateWasteRecordRequest(Guid.NewGuid(), default, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.WasteDate);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new CreateWasteRecordRequest(Guid.NewGuid(), DateTime.UtcNow, null);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class AddWasteRecordItemValidatorTests
{
    private readonly AddWasteRecordItemValidator _validator = new();

    [Fact]
    public void ProductId_Empty_ShouldHaveError()
    {
        var request = new AddWasteRecordItemRequest(Guid.Empty, 1, 10, WasteReasonCode.Expired, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.ProductId);
    }

    [Fact]
    public void Quantity_Zero_ShouldHaveError()
    {
        var request = new AddWasteRecordItemRequest(Guid.NewGuid(), 0, 10, WasteReasonCode.Expired, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Quantity);
    }

    [Fact]
    public void Quantity_Negative_ShouldHaveError()
    {
        var request = new AddWasteRecordItemRequest(Guid.NewGuid(), -5, 10, WasteReasonCode.Expired, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Quantity);
    }

    [Fact]
    public void UnitCost_Negative_ShouldHaveError()
    {
        var request = new AddWasteRecordItemRequest(Guid.NewGuid(), 1, -1, WasteReasonCode.Expired, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.UnitCost);
    }

    [Fact]
    public void ReasonCode_Invalid_ShouldHaveError()
    {
        var request = new AddWasteRecordItemRequest(Guid.NewGuid(), 1, 10, (WasteReasonCode)999, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.ReasonCode);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new AddWasteRecordItemRequest(Guid.NewGuid(), 2, 15.5m, WasteReasonCode.Damaged, null, null);
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}
