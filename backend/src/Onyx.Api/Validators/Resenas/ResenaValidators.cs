using FluentValidation;
using Onyx.Api.DTOs.Resenas;

namespace Onyx.Api.Validators.Resenas;

public class CrearResenaRequestValidator : AbstractValidator<CrearResenaRequest>
{
    public CrearResenaRequestValidator()
    {
        RuleFor(x => x.ProductoId).NotEmpty();
        RuleFor(x => x.Puntaje).InclusiveBetween(1, 5);
        RuleFor(x => x.Comentario).MaximumLength(2000);
    }
}
