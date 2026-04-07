using ERP.Application.Features.Counting.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Counting.Validators;

public class CreateStockCountValidator : AbstractValidator<CreateStockCountRequest>
{
    public CreateStockCountValidator()
    {
        RuleFor(x => x.LocationId).NotEmpty();
        RuleFor(x => x.CountType).IsInEnum();
    }
}

public class AddStockCountItemValidator : AbstractValidator<AddStockCountItemRequest>
{
    public AddStockCountItemValidator()
    {
        RuleFor(x => x.ProductId).NotEmpty();
        RuleFor(x => x.CountedQuantity).GreaterThanOrEqualTo(0);
    }
}
