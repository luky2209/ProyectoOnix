using FluentValidation;
using Onyx.Api.DTOs.Contacto;

namespace Onyx.Api.Validators.Contacto;

public class EnviarContactoRequestValidator : AbstractValidator<EnviarContactoRequest>
{
    public EnviarContactoRequestValidator()
    {
        RuleFor(x => x.Nombre).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Asunto).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Mensaje).NotEmpty().MinimumLength(10).MaximumLength(4000);
        // El honeypot se valida en el controlador (debe venir vacio). No se rechaza aca
        // para no delatar su existencia ante un bot.
        RuleFor(x => x.SitioWeb).MaximumLength(200);

        // El token del captcha solo se acota en longitud; su validez la comprueba
        // TurnstileService contra Cloudflare.
        RuleFor(x => x.CaptchaToken).MaximumLength(2048);
    }
}
