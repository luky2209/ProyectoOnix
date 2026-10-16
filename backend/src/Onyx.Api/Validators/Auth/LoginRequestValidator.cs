using FluentValidation;
using Onyx.Api.DTOs.Auth;

namespace Onyx.Api.Validators.Auth;

public class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(256);

        RuleFor(x => x.Password)
            .NotEmpty();

        // El token del captcha solo se acota en longitud; su validez la comprueba
        // TurnstileService contra Cloudflare.
        RuleFor(x => x.CaptchaToken).MaximumLength(2048);
    }
}