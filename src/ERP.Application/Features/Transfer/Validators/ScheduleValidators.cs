using ERP.Application.Features.Transfer.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Transfer.Validators;

public class CreateScheduleRequestValidator : AbstractValidator<CreateScheduleRequest>
{
    public CreateScheduleRequestValidator()
    {
        RuleFor(x => x.StoreId).NotEmpty();
        RuleFor(x => x.WarehouseId).NotEmpty();
        RuleFor(x => x.DayOfWeek).IsInEnum();
        RuleFor(x => x.CutoffTime).NotEmpty()
            .Must(BeValidTimeOnly).WithMessage("CutoffTime must be a valid time (HH:mm).");
        RuleFor(x => x.DeliveryTime).NotEmpty()
            .Must(BeValidTimeOnly).WithMessage("DeliveryTime must be a valid time (HH:mm).");
        RuleFor(x => x.Notes).MaximumLength(500);
    }

    private static bool BeValidTimeOnly(string time) =>
        TimeOnly.TryParse(time, out _);
}

public class UpdateScheduleRequestValidator : AbstractValidator<UpdateScheduleRequest>
{
    public UpdateScheduleRequestValidator()
    {
        RuleFor(x => x.CutoffTime).NotEmpty()
            .Must(BeValidTimeOnly).WithMessage("CutoffTime must be a valid time (HH:mm).");
        RuleFor(x => x.DeliveryTime).NotEmpty()
            .Must(BeValidTimeOnly).WithMessage("DeliveryTime must be a valid time (HH:mm).");
        RuleFor(x => x.Notes).MaximumLength(500);
    }

    private static bool BeValidTimeOnly(string time) =>
        TimeOnly.TryParse(time, out _);
}

public class CreateScheduleExceptionRequestValidator : AbstractValidator<CreateScheduleExceptionRequest>
{
    public CreateScheduleExceptionRequestValidator()
    {
        RuleFor(x => x.ExceptionDate).NotEmpty();
        RuleFor(x => x.ExceptionType).IsInEnum();
        RuleFor(x => x.Reason).NotEmpty().MaximumLength(500);
        RuleFor(x => x.NewDeliveryDate)
            .NotEmpty()
            .When(x => x.ExceptionType == Domain.Features.Transfer.Entities.DeliveryExceptionType.Rescheduled)
            .WithMessage("NewDeliveryDate is required when rescheduling.");
    }
}
