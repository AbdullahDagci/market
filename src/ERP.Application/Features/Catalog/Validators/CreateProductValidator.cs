using ERP.Application.Features.Catalog.DTOs;
using FluentValidation;

namespace ERP.Application.Features.Catalog.Validators;

public class CreateProductValidator : AbstractValidator<CreateProductRequest>
{
    public CreateProductValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(300);
        RuleFor(x => x.Description).MaximumLength(2000);
        RuleFor(x => x.ProductType).IsInEnum();
        RuleFor(x => x.CategoryId).NotEmpty();
        RuleFor(x => x.PrimaryUnitId).NotEmpty();
        RuleFor(x => x.ImageUrl).MaximumLength(500);
    }
}

public class UpdateProductValidator : AbstractValidator<UpdateProductRequest>
{
    public UpdateProductValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(300);
        RuleFor(x => x.Description).MaximumLength(2000);
        RuleFor(x => x.CategoryId).NotEmpty();
        RuleFor(x => x.PrimaryUnitId).NotEmpty();
        RuleFor(x => x.ImageUrl).MaximumLength(500);
    }
}

public class CreateCategoryValidator : AbstractValidator<CreateCategoryRequest>
{
    public CreateCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
    }
}

public class UpdateCategoryValidator : AbstractValidator<UpdateCategoryRequest>
{
    public UpdateCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
    }
}

public class CreateBrandValidator : AbstractValidator<CreateBrandRequest>
{
    public CreateBrandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
    }
}

public class UpdateBrandValidator : AbstractValidator<UpdateBrandRequest>
{
    public UpdateBrandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
    }
}

public class CreateProductUnitValidator : AbstractValidator<CreateProductUnitRequest>
{
    public CreateProductUnitValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Symbol).NotEmpty().MaximumLength(20);
    }
}

public class CreateTaxProfileValidator : AbstractValidator<CreateTaxProfileRequest>
{
    public CreateTaxProfileValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.TaxRate).GreaterThanOrEqualTo(0).LessThanOrEqualTo(100);
    }
}

public class CreateBarcodeValidator : AbstractValidator<CreateBarcodeRequest>
{
    public CreateBarcodeValidator()
    {
        RuleFor(x => x.Barcode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.BarcodeType).IsInEnum();
    }
}

public class UpdateStockPolicyValidator : AbstractValidator<UpdateStockPolicyRequest>
{
    public UpdateStockPolicyValidator()
    {
        RuleFor(x => x.CostingMethod).IsInEnum();
        RuleFor(x => x.ExpiryAction).IsInEnum();
        RuleFor(x => x.MinStockLevel).GreaterThanOrEqualTo(0);
        RuleFor(x => x.MaxStockLevel).GreaterThanOrEqualTo(0);
        RuleFor(x => x.ReorderPoint).GreaterThanOrEqualTo(0);
        RuleFor(x => x.ReorderQuantity).GreaterThanOrEqualTo(0);
    }
}

public class CreateVariantValidator : AbstractValidator<CreateVariantRequest>
{
    public CreateVariantValidator()
    {
        RuleFor(x => x.SKU).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(400);
    }
}

public class CreateBundleLineValidator : AbstractValidator<CreateBundleLineRequest>
{
    public CreateBundleLineValidator()
    {
        RuleFor(x => x.ComponentProductId).NotEmpty();
        RuleFor(x => x.UnitId).NotEmpty();
        RuleFor(x => x.Quantity).GreaterThan(0);
    }
}

public class CreateProductTagValidator : AbstractValidator<CreateProductTagRequest>
{
    public CreateProductTagValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Color).MaximumLength(10);
    }
}

public class CreateVariantAttributeValidator : AbstractValidator<CreateVariantAttributeRequest>
{
    public CreateVariantAttributeValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
    }
}

public class CreateVariantAttributeValueValidator : AbstractValidator<CreateVariantAttributeValueRequest>
{
    public CreateVariantAttributeValueValidator()
    {
        RuleFor(x => x.Value).NotEmpty().MaximumLength(100);
    }
}
