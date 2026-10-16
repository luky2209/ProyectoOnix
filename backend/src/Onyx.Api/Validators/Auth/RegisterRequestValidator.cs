using FluentValidation;
using Onyx.Api.DTOs.Auth;

namespace Onyx.Api.Validators.Auth;

public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(256);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .MaximumLength(100);

        RuleFor(x => x.Nombre)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(x => x.Apellido)
            .NotEmpty()
            .MaximumLength(100);

        // El token del captcha solo se acota en longitud; su validez la comprueba
        // TurnstileService contra Cloudflare.
        RuleFor(x => x.CaptchaToken).MaximumLength(2048);
    }
}