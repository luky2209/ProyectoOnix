using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Onyx.Api.Validation;

/// <summary>
/// Ejecuta los validadores de FluentValidation registrados para cada argumento de
/// accion y vuelca los errores en ModelState. Con [ApiController], eso hace que la
/// API responda 400 con un ValidationProblemDetails.
///
/// Por que existe: AddValidatorsFromAssembly SOLO registra los validadores en el
/// contenedor de dependencias; no los engancha al pipeline de MVC. Sin este filtro
/// los validadores nunca se ejecutan. Es el enganche que falta, no un parche.
/// </summary>
public sealed class ValidationFilter : IAsyncActionFilter
{
    private readonly IServiceProvider _serviceProvider;

    public ValidationFilter(IServiceProvider serviceProvider)
    {
        _serviceProvider = serviceProvider;
    }

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        foreach (var argumento in context.ActionArguments.Values)
        {
            if (argumento is null)
            {
                continue;
            }

            var tipoValidador = typeof(IValidator<>).MakeGenericType(argumento.GetType());
            if (_serviceProvider.GetService(tipoValidador) is not IValidator validador)
            {
                continue;
            }

            var resultado = await validador.ValidateAsync(
                new ValidationContext<object>(argumento),
                context.HttpContext.RequestAborted);

            if (resultado.IsValid)
            {
                continue;
            }

            foreach (var error in resultado.Errors)
            {
                context.ModelState.AddModelError(error.PropertyName, error.ErrorMessage);
            }
        }

        if (!context.ModelState.IsValid)
        {
            context.Result = new BadRequestObjectResult(new ValidationProblemDetails(context.ModelState));
            return;
        }

        await next();
    }
}
