using ERP.Application.Features.SystemAudit.DTOs;
using FluentValidation;

namespace ERP.Application.Features.SystemAudit.Validators;

public class CreateSystemSettingValidator : AbstractValidator<CreateSystemSettingRequest>
{
    public CreateSystemSettingValidator()
    {
        RuleFor(x => x.Key).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Value).NotEmpty();
    }
}

public class CreateNotificationValidator : AbstractValidator<CreateNotificationRequest>
{
    public CreateNotificationValidator()
    {
        RuleFor(x => x.UserId).NotEmpty();
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Message).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.Type).IsInEnum();
    }
}
