using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Validators;
using FluentValidation.TestHelper;

namespace ERP.UnitTests.Validators;

public class LoginRequestValidatorTests
{
    private readonly LoginRequestValidator _validator = new();

    [Fact]
    public void Email_Empty_ShouldHaveError()
    {
        var request = new LoginRequest { Email = "", Password = "pass" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Email);
    }

    [Fact]
    public void Email_InvalidFormat_ShouldHaveError()
    {
        var request = new LoginRequest { Email = "notanemail", Password = "pass" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Email);
    }

    [Fact]
    public void Password_Empty_ShouldHaveError()
    {
        var request = new LoginRequest { Email = "test@test.com", Password = "" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Password);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new LoginRequest { Email = "test@test.com", Password = "password123" };
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class CreateUserRequestValidatorTests
{
    private readonly CreateUserRequestValidator _validator = new();

    [Fact]
    public void Email_Empty_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "", Password = "Test1234", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Email);
    }

    [Fact]
    public void Email_InvalidFormat_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "invalid", Password = "Test1234", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Email);
    }

    [Fact]
    public void Password_Empty_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Password);
    }

    [Fact]
    public void Password_TooShort_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "Ab1", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Password);
    }

    [Fact]
    public void Password_NoUppercase_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "abcdefg1", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Password);
    }

    [Fact]
    public void Password_NoLowercase_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "ABCDEFG1", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Password);
    }

    [Fact]
    public void Password_NoDigit_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "Abcdefgh", FullName = "Test" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.Password);
    }

    [Fact]
    public void FullName_Empty_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "Test1234", FullName = "" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.FullName);
    }

    [Fact]
    public void FullName_TooLong_ShouldHaveError()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "Test1234", FullName = new string('a', 201) };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.FullName);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new CreateUserRequest { Email = "test@test.com", Password = "Test1234", FullName = "John Doe" };
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class ChangePasswordRequestValidatorTests
{
    private readonly ChangePasswordRequestValidator _validator = new();

    [Fact]
    public void CurrentPassword_Empty_ShouldHaveError()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "", NewPassword = "NewPass1" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.CurrentPassword);
    }

    [Fact]
    public void NewPassword_Empty_ShouldHaveError()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "old", NewPassword = "" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.NewPassword);
    }

    [Fact]
    public void NewPassword_TooShort_ShouldHaveError()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "old", NewPassword = "Ab1" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.NewPassword);
    }

    [Fact]
    public void NewPassword_NoUppercase_ShouldHaveError()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "old", NewPassword = "abcdefg1" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.NewPassword);
    }

    [Fact]
    public void NewPassword_NoLowercase_ShouldHaveError()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "old", NewPassword = "ABCDEFG1" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.NewPassword);
    }

    [Fact]
    public void NewPassword_NoDigit_ShouldHaveError()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "old", NewPassword = "Abcdefgh" };
        var result = _validator.TestValidate(request);
        result.ShouldHaveValidationErrorFor(x => x.NewPassword);
    }

    [Fact]
    public void ValidRequest_ShouldNotHaveErrors()
    {
        var request = new ChangePasswordRequest { CurrentPassword = "oldpass", NewPassword = "NewPass1" };
        var result = _validator.TestValidate(request);
        result.ShouldNotHaveAnyValidationErrors();
    }
}
