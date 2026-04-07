using ERP.Application.Features.Pricing.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Pricing.Validators;

public class GenerateLabelBatchValidator : AbstractValidator<GenerateLabelBatchRequest>
{
    public GenerateLabelBatchValidator()
    {
        RuleFor(x => x.StoreId).NotEmpty();
        RuleFor(x => x.ProductIds).NotEmpty().Must(x => x.Count > 0).WithMessage("At least one product is required.");
    }
}
