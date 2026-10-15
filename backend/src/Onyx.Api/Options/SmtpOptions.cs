namespace Onyx.Api.Options;

/// <summary>
/// Configuracion de salida de mails. Si Host esta vacio, los mails se escriben en
/// el log (modo offline/dev). Con Host seteado usa SMTP real (ej: smtp4dev local).
/// </summary>
public class SmtpOptions
{
    public const string SectionName = "Smtp";

    public string? Host { get; set; }
    public int Port { get; set; } = 25;
    public string? User { get; set; }
    public string? Password { get; set; }
    public bool EnableSsl { get; set; }
    public string From { get; set; } = "no-responder@onyx.local";
}
