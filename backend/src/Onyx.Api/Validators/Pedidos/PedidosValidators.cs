using FluentValidation;
using Onyx.Api.DTOs.Pedidos;

namespace Onyx.Api.Validators.Pedidos;

public class ItemCarritoRequestValidator : AbstractValidator<ItemCarritoRequest>
{
    public ItemCarritoRequestValidator()
    {
        RuleFor(x => x.ProductoVarianteId).NotEmpty();
        RuleFor(x => x.Cantidad).GreaterThan(0);
    }
}

public class DatosEnvioRequestValidator : AbstractValidator<DatosEnvioRequest>
{
    public DatosEnvioRequestValidator()
    {
        RuleFor(x => x.NombreEnvio).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Calle).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Ciudad).NotEmpty().MaximumLength(100);
        RuleFor(x => x.CodigoPostal).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Provincia).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Telefono).MaximumLength(40);
    }
}

public class DatosPagoRequestValidator : AbstractValidator<DatosPagoRequest>
{
    public DatosPagoRequestValidator()
    {
        RuleFor(x => x.NumeroTarjeta).MaximumLength(20);
        RuleFor(x => x.Titular).MaximumLength(100);
        RuleFor(x => x.Vencimiento).MaximumLength(10);
        RuleFor(x => x.Cvv).MaximumLength(6);
    }
}

public class CalcularPedidoRequestValidator : AbstractValidator<CalcularPedidoRequest>
{
    public CalcularPedidoRequestValidator()
    {
        RuleFor(x => x.Items).NotEmpty();
        RuleForEach(x => x.Items).SetValidator(new ItemCarritoRequestValidator());
        RuleFor(x => x.CodigoCupon).MaximumLength(40);
    }
}

public class CrearPedidoRequestValidator : AbstractValidator<CrearPedidoRequest>
{
    public CrearPedidoRequestValidator()
    {
        RuleFor(x => x.Items).NotEmpty();
        RuleForEach(x => x.Items).SetValidator(new ItemCarritoRequestValidator());
        RuleFor(x => x.Envio).SetValidator(new DatosEnvioRequestValidator());
        RuleFor(x => x.Pago).SetValidator(new DatosPagoRequestValidator()!);
        RuleFor(x => x.CodigoCupon).MaximumLength(40);
    }
}
