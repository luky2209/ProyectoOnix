namespace Onyx.Api.Services;

/// <summary>
/// Puerto de salida de mails. El envio es "best-effort": un fallo al enviar no
/// debe tumbar la operacion de negocio (ej: el registro del usuario ya se guardo).
/// El contrato es NO lanzar por problemas de entrega; se deja registro en el log.
/// </summary>
public interface IEmailSender
{
    Task EnviarVerificacionEmailAsync(
        string destinatario,
        string nombre,
        string enlace,
        CancellationToken cancellationToken);
}
