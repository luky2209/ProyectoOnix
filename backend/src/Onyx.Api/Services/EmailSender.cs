using Microsoft.Extensions.Options;
using Onyx.Api.Options;
using System.Net;
using System.Net.Mail;

namespace Onyx.Api.Services;

/// <summary>
/// Implementacion de <see cref="IEmailSender"/>. Sin SMTP configurado escribe el
/// enlace en el log (trabajo offline). Con SMTP configurado envia el mail real.
/// </summary>
public sealed class EmailSender : IEmailSender
{
    private readonly SmtpOptions _options;
    private readonly ILogger<EmailSender> _logger;

    public EmailSender(IOptions<SmtpOptions> options, ILogger<EmailSender> logger)
    {
        _options = options.Value;
        _logger = logger;
    }

    public async Task EnviarVerificacionEmailAsync(
        string destinatario,
        string nombre,
        string enlace,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_options.Host))
        {
            _logger.LogWarning(
                "SMTP no configurado. Enlace de verificacion para {Destinatario}: {Enlace}",
                destinatario,
                enlace);
            return;
        }

        try
        {
            using var mensaje = new MailMessage(
                _options.From,
                destinatario,
                "ONIX - Verifica tu email",
                ConstruirCuerpo(nombre, enlace));

            using var cliente = new SmtpClient(_options.Host, _options.Port)
            {
                EnableSsl = _options.EnableSsl
            };

            if (!string.IsNullOrWhiteSpace(_options.User))
            {
                cliente.Credentials = new NetworkCredential(_options.User, _options.Password);
            }

            await cliente.SendMailAsync(mensaje, cancellationToken);
            _logger.LogInformation("Email de verificacion enviado a {Destinatario}", destinatario);
        }
        catch (Exception ex)
        {
            // El mail es un canal secundario: no se propaga el fallo de entrega.
            _logger.LogError(ex, "No se pudo enviar el email de verificacion a {Destinatario}", destinatario);
        }
    }

    private static string ConstruirCuerpo(string nombre, string enlace)
    {
        return $"""
            Hola {nombre},

            Gracias por registrarte en ONIX. Para activar tu cuenta confirma tu email:

            {enlace}

            Si no creaste esta cuenta, ignora este mensaje.
            """;
    }
}
