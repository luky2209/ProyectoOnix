using FluentValidation;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Enums;

namespace Onyx.Api.Validators.Admin;

public class VarianteProductoDtoValidator : AbstractValidator<VarianteProductoDto>
{
    public VarianteProductoDtoValidator()
    {
        RuleFor(x => x.Talle).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Color).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Sku).NotEmpty().MaximumLength(64);
        RuleFor(x => x.Stock).GreaterThanOrEqualTo(0);
        RuleFor(x => x.PrecioOverride).GreaterThan(0).When(x => x.PrecioOverride.HasValue);
    }
}

public class ImagenProductoDtoValidator : AbstractValidator<ImagenProductoDto>
{
    public ImagenProductoDtoValidator()
    {
        RuleFor(x => x.Url).NotEmpty().MaximumLength(500);
        RuleFor(x => x.Orden).GreaterThanOrEqualTo(0);
    }
}

public class CrearProductoDtoValidator : AbstractValidator<CrearProductoDto>
{
    public CrearProductoDtoValidator()
    {
        RuleFor(x => x.Nombre).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200)
            .Matches("^[a-z0-9]+(?:-[a-z0-9]+)*$").WithMessage("El slug solo admite minusculas, numeros y guiones.");
        RuleFor(x => x.Descripcion).MaximumLength(4000);
        RuleFor(x => x.CategoriaId).NotEmpty();
        RuleFor(x => x.Precio).GreaterThan(0);
        RuleFor(x => x.DescuentoPorcentaje).InclusiveBetween(0, 100);
        RuleFor(x => x.Variantes).NotEmpty();
        RuleForEach(x => x.Variantes).SetValidator(new VarianteProductoDtoValidator());
        RuleForEach(x => x.Imagenes).SetValidator(new ImagenProductoDtoValidator());
    }
}

public class ActualizarProductoDtoValidator : AbstractValidator<ActualizarProductoDto>
{
    public ActualizarProductoDtoValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Nombre).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200)
            .Matches("^[a-z0-9]+(?:-[a-z0-9]+)*$").WithMessage("El slug solo admite minusculas, numeros y guiones.");
        RuleFor(x => x.Descripcion).MaximumLength(4000);
        RuleFor(x => x.CategoriaId).NotEmpty();
        RuleFor(x => x.Precio).GreaterThan(0);
        RuleFor(x => x.DescuentoPorcentaje).InclusiveBetween(0, 100);
        RuleFor(x => x.Variantes).NotEmpty();
        RuleForEach(x => x.Variantes).SetValidator(new VarianteProductoDtoValidator());
        RuleForEach(x => x.Imagenes).SetValidator(new ImagenProductoDtoValidator());
    }
}

public class CrearCuponDtoValidator : AbstractValidator<CrearCuponDto>
{
    public CrearCuponDtoValidator()
    {
        RuleFor(x => x.Codigo).NotEmpty().MaximumLength(40)
            .Matches("^[A-Za-z0-9]+$").WithMessage("El codigo solo admite letras y numeros.");
        RuleFor(x => x.Valor).GreaterThan(0);
        RuleFor(x => x.MontoMinimo).GreaterThanOrEqualTo(0);
        RuleFor(x => x.UsosMaximos).GreaterThan(0).When(x => x.UsosMaximos.HasValue);
        RuleFor(x => x.Descripcion).MaximumLength(200);
        RuleFor(x => x.Valor).LessThanOrEqualTo(100)
            .When(x => x.Tipo == TipoCupon.Porcentaje)
            .WithMessage("Un cupon por porcentaje no puede superar 100.");
        RuleFor(x => x.FechaExpiracion).GreaterThan(x => x.FechaInicio)
            .When(x => x.FechaInicio.HasValue && x.FechaExpiracion.HasValue)
            .WithMessage("La fecha de expiracion debe ser posterior a la de inicio.");
    }
}

public class ActualizarCuponDtoValidator : AbstractValidator<ActualizarCuponDto>
{
    public ActualizarCuponDtoValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Codigo).NotEmpty().MaximumLength(40)
            .Matches("^[A-Za-z0-9]+$").WithMessage("El codigo solo admite letras y numeros.");
        RuleFor(x => x.Valor).GreaterThan(0);
        RuleFor(x => x.MontoMinimo).GreaterThanOrEqualTo(0);
        RuleFor(x => x.UsosMaximos).GreaterThan(0).When(x => x.UsosMaximos.HasValue);
        RuleFor(x => x.Descripcion).MaximumLength(200);
        RuleFor(x => x.Valor).LessThanOrEqualTo(100)
            .When(x => x.Tipo == TipoCupon.Porcentaje)
            .WithMessage("Un cupon por porcentaje no puede superar 100.");
        RuleFor(x => x.FechaExpiracion).GreaterThan(x => x.FechaInicio)
            .When(x => x.FechaInicio.HasValue && x.FechaExpiracion.HasValue)
            .WithMessage("La fecha de expiracion debe ser posterior a la de inicio.");
    }
}

public class CambiarEstadoPedidoDtoValidator : AbstractValidator<CambiarEstadoPedidoDto>
{
    public CambiarEstadoPedidoDtoValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Estado).IsInEnum();
    }
}

public class CambiarRolUsuarioDtoValidator : AbstractValidator<CambiarRolUsuarioDto>
{
    public CambiarRolUsuarioDtoValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Rol).IsInEnum();
    }
}

public class ModerarResenaDtoValidator : AbstractValidator<ModerarResenaDto>
{
    public ModerarResenaDtoValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Estado).IsInEnum();
    }
}

public class MarcarLeidoMensajeDtoValidator : AbstractValidator<MarcarLeidoMensajeDto>
{
    public MarcarLeidoMensajeDtoValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
    }
}
