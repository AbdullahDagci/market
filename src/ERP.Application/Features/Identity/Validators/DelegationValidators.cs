using ERP.Application.Features.Identity.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Identity.Validators;

public class CreateDelegationRequestValidator : AbstractValidator<CreateDelegationRequest>
{
    public CreateDelegationRequestValidator()
    {
        RuleFor(x => x.DelegateUserId)
            .NotEmpty().WithMessage("Delegate user is required.");

        RuleFor(x => x.RoleIds)
            .NotEmpty().WithMessage("At least one role is required.")
            .Must(r => r.Count > 0).WithMessage("At least one role must be specified.");

        RuleFor(x => x.StartDate)
            .LessThan(x => x.EndDate).WithMessage("Start date must be before end date.");

        RuleFor(x => x.EndDate)
            .GreaterThan(DateTime.UtcNow).WithMessage("End date must be in the future.");

        RuleFor(x => x.Reason)
            .NotEmpty().WithMessage("Reason is required.")
            .MaximumLength(500).WithMessage("Reason must not exceed 500 characters.");
    }
}
