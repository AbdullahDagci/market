using ERP.Application.Features.Integration.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Integration.Validators;

public class CreateWebhookValidator : AbstractValidator<CreateWebhookRequest>
{
    public CreateWebhookValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Url).NotEmpty().MaximumLength(500);
        RuleFor(x => x.EventTypes).NotEmpty();
    }
}
