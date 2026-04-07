using ERP.Application.Features.Waste.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Waste.Validators;

public class CreateWasteRecordValidator : AbstractValidator<CreateWasteRecordRequest>
{
    public CreateWasteRecordValidator()
    {
        RuleFor(x => x.LocationId).NotEmpty();
        RuleFor(x => x.WasteDate).NotEmpty();
    }
}

public class AddWasteRecordItemValidator : AbstractValidator<AddWasteRecordItemRequest>
{
    public AddWasteRecordItemValidator()
    {
        RuleFor(x => x.ProductId).NotEmpty();
        RuleFor(x => x.Quantity).GreaterThan(0);
        RuleFor(x => x.UnitCost).GreaterThanOrEqualTo(0);
        RuleFor(x => x.ReasonCode).IsInEnum();
    }
}
