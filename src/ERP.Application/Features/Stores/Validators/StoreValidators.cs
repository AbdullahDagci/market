using ERP.Application.Features.Stores.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Stores.Validators;

public class CreateStoreRequestValidator : AbstractValidator<CreateStoreRequest>
{
    public CreateStoreRequestValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.City).MaximumLength(100);
        RuleFor(x => x.District).MaximumLength(100);
        RuleFor(x => x.Address).MaximumLength(500);
        RuleFor(x => x.Phone).MaximumLength(20);
    }
}

public class UpdateStoreRequestValidator : AbstractValidator<UpdateStoreRequest>
{
    public UpdateStoreRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.City).MaximumLength(100);
        RuleFor(x => x.District).MaximumLength(100);
        RuleFor(x => x.Address).MaximumLength(500);
        RuleFor(x => x.Phone).MaximumLength(20);
    }
}

public class CreateStoreCashRegisterRequestValidator : AbstractValidator<CreateStoreCashRegisterRequest>
{
    public CreateStoreCashRegisterRequestValidator()
    {
        RuleFor(x => x.RegisterNumber).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Name).MaximumLength(100);
    }
}

public class CreateOkcDeviceRequestValidator : AbstractValidator<CreateOkcDeviceRequest>
{
    public CreateOkcDeviceRequestValidator()
    {
        RuleFor(x => x.StoreId).NotEmpty();
        RuleFor(x => x.Brand).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Model).NotEmpty().MaximumLength(100);
        RuleFor(x => x.SerialNumber).NotEmpty().MaximumLength(50);
        RuleFor(x => x.ConnectionType).IsInEnum();
        RuleFor(x => x.IpAddress).MaximumLength(50);
        RuleFor(x => x.Port).InclusiveBetween(1, 65535).When(x => x.Port.HasValue);
    }
}

public class CreateZReportRequestValidator : AbstractValidator<CreateZReportRequest>
{
    public CreateZReportRequestValidator()
    {
        RuleFor(x => x.ReportNumber).GreaterThan(0);
        RuleFor(x => x.ReportDate).NotEmpty();
        RuleFor(x => x.TotalSales).GreaterThanOrEqualTo(0);
        RuleFor(x => x.TotalReturns).GreaterThanOrEqualTo(0);
        RuleFor(x => x.TotalVat).GreaterThanOrEqualTo(0);
        RuleFor(x => x.CashTotal).GreaterThanOrEqualTo(0);
        RuleFor(x => x.CardTotal).GreaterThanOrEqualTo(0);
    }
}
