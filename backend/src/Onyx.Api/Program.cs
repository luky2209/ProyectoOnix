using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Onyx.Api.Configuration;
using Onyx.Api.Middleware;
using Onyx.Api.Options;
using Onyx.Api.Services;
using Onyx.Api.Validation;
using Onyx.Infrastructure.Persistence;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// En Development, WebApplication.CreateBuilder ya carga los user-secrets.
// No se agregan a mano: en produccion solo deben mandar las variables de entorno.

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();

builder.Services.AddControllers(options =>
{
    // Engancha FluentValidation al pipeline de MVC. AddValidatorsFromAssembly solo
    // registra los validadores; sin este filtro global nunca se ejecutan.
    options.Filters.Add<ValidationFilter>();
})
.AddJsonOptions(options =>
{
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    options.JsonSerializerOptions.PropertyNameCaseInsensitive = false;
});

builder.Services.AddOpenApi();

// Acepta el formato Npgsql o la URI postgresql:// que entrega Neon tal cual.
var connectionString = ConnectionStringResolver.Resolve(
    builder.Configuration.GetConnectionString("Onyx")
    ?? throw new InvalidOperationException(
        "Falta la cadena de conexion 'ConnectionStrings:Onyx'. En local usa user-secrets; " +
        "en el hosting configura la variable de entorno ConnectionStrings__Onyx."));

builder.Services.AddDbContext<OnyxDbContext>(options =>
    options.UseNpgsql(connectionString)
           .UseSnakeCaseNamingConvention());

builder.Services.AddScoped<IPasswordHasher, Argon2PasswordHasher>();
builder.Services.AddScoped<IEmailSender, EmailSender>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ICatalogoService, CatalogoService>();
builder.Services.AddScoped<IPedidoService, PedidoService>();
builder.Services.AddScoped<IResenaService, ResenaService>();
builder.Services.AddScoped<IUploadService, UploadService>();
builder.Services.AddScoped<IAuditoriaService, AuditoriaService>();
builder.Services.AddScoped<IContactoService, ContactoService>();
builder.Services.AddScoped<IAdminProductosService, AdminProductosService>();
builder.Services.AddScoped<IAdminCuponesService, AdminCuponesService>();
builder.Services.AddScoped<IAdminPedidosService, AdminPedidosService>();
builder.Services.AddScoped<IAdminUsuariosService, AdminUsuariosService>();
builder.Services.AddScoped<IAdminResenasService, AdminResenasService>();
builder.Services.AddScoped<IAdminMensajesService, AdminMensajesService>();

builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.AddOptions<JwtOptions>()
    .Bind(builder.Configuration.GetSection(JwtOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();

// URL publica del frontend. En Render se deduce de RENDER_EXTERNAL_URL; un valor
// explicito distinto de localhost (dominio propio) siempre gana.
var origenFrontend = PublicOriginResolver.Resolve(
    builder.Configuration[$"{AuthOptions.SectionName}:FrontendOrigin"],
    Environment.GetEnvironmentVariable("RENDER_EXTERNAL_URL"));

builder.Services.AddOptions<AuthOptions>()
    .Bind(builder.Configuration.GetSection(AuthOptions.SectionName))
    .PostConfigure(options => options.FrontendOrigin = origenFrontend)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddOptions<SmtpOptions>()
    .Bind(builder.Configuration.GetSection(SmtpOptions.SectionName));

builder.Services.Configure<TurnstileOptions>(builder.Configuration.GetSection(TurnstileOptions.SectionName));

// Cliente HTTP dedicado al captcha: timeout corto para que una Cloudflare lenta no
// cuelgue el login. Sin clave secreta el servicio queda en modo offline (honeypot).
builder.Services.AddHttpClient<ITurnstileService, TurnstileService>(http =>
{
    http.Timeout = TimeSpan.FromSeconds(5);
});

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
    ?? throw new InvalidOperationException("Configuracion JWT no encontrada.");

// No se admite un secreto por defecto: si falta o es corto, la app no arranca.
// Esto evita firmar tokens con un secreto debil o compartido por error.
if (string.IsNullOrWhiteSpace(jwtOptions.SecretKey) || jwtOptions.SecretKey.Length < 32)
{
    throw new InvalidOperationException(
        "Falta 'Jwt:SecretKey' o es demasiado corta (minimo 32 caracteres). " +
        "Configurala con user-secrets del proyecto Onyx.Api.");
}

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtOptions.SecretKey)),
            ClockSkew = TimeSpan.FromSeconds(30)
        };
    });

builder.Services.AddAuthorization();

// HSTS robusto en produccion: un ano, subdominios y preload.
builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);
    options.IncludeSubDomains = true;
    options.Preload = true;
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy.WithOrigins(origenFrontend)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Detras de un proxy, RemoteIpAddress es la del proxy. Reenviar cabeceras permite
// que el rate limiting y la auditoria vean la IP real del cliente.
// Los proxies confiables se declaran por configuracion (ForwardedHeaders:KnownProxies)
// para que un atacante no pueda falsificar X-Forwarded-For desde Internet.
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;

    if (builder.Configuration.GetValue<bool>("ForwardedHeaders:TrustProxy"))
    {
        // En PaaS (Render/Railway) la app solo recibe trafico del proxy de la
        // plataforma. Se confia en un unico salto para obtener la IP real y el
        // esquema original sin permitir que un cliente falsifique la cabecera.
        options.KnownIPNetworks.Clear();
        options.KnownProxies.Clear();
        options.ForwardLimit = 1;
    }
    else
    {
        var conocidos = builder.Configuration.GetSection("ForwardedHeaders:KnownProxies").Get<string[]>() ?? Array.Empty<string>();
        foreach (var ip in conocidos)
        {
            if (System.Net.IPAddress.TryParse(ip, out var direccion))
            {
                options.KnownProxies.Add(direccion);
            }
        }
    }
});

builder.Services.AddRateLimiter(options =>
{
    // Limite global por IP para toda la API (los archivos estaticos quedan afuera).
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 100,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 10
            }));

    // Limite mas estricto para autenticacion (registro, login, refresh).
    options.AddPolicy("Auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));

    // Particion por usuario autenticado si existe, sino por IP: evita que un usuario
    // abuse endpoints costosos compartiendo IP con otros (NAT/proxy).
    static string ClaveUsuarioOIp(HttpContext ctx)
    {
        var idUsuario = ctx.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        return !string.IsNullOrWhiteSpace(idUsuario) ? $"u:{idUsuario}" : $"ip:{ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown"}";
    }

    // Calculo de pedido (anonimo): evita scrapers de precios / fuerza bruta.
    options.AddPolicy("Calculo", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));

    // Alta de pedidos: mas laxo que auth pero aun acotado.
    options.AddPolicy("Pedidos", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: ClaveUsuarioOIp(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 20,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));

    // Alta de resenas: evita spam.
    options.AddPolicy("Resenas", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: ClaveUsuarioOIp(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));

    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
});

var app = builder.Build();

// Migraciones y datos iniciales. En desarrollo se hace siempre; en produccion
// solo cuando la plataforma lo pide explicitamente (Database__ApplyMigrationsOnStartup
// y Database__SeedDemoData). Asi un deploy normal nunca toca una base existente.
var aplicarMigraciones = app.Environment.IsDevelopment()
    || builder.Configuration.GetValue<bool>("Database:ApplyMigrationsOnStartup");
var sembrarDatos = app.Environment.IsDevelopment()
    || builder.Configuration.GetValue<bool>("Database:SeedDemoData");

if (aplicarMigraciones || sembrarDatos)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<OnyxDbContext>();

    if (aplicarMigraciones)
    {
        await db.Database.MigrateAsync();
    }

    if (sembrarDatos)
    {
        var seedOptions = builder.Configuration.GetSection(SeedOptions.SectionName).Get<SeedOptions>()
            ?? new SeedOptions();

        if (app.Environment.IsDevelopment())
        {
            // Claves demo solo para la maquina local.
            seedOptions.CreateDemoUsers = true;
            seedOptions.AdminPassword = string.IsNullOrWhiteSpace(seedOptions.AdminPassword) ? "Admin123!" : seedOptions.AdminPassword;
            seedOptions.EmpleadoPassword = string.IsNullOrWhiteSpace(seedOptions.EmpleadoPassword) ? "Empleado123!" : seedOptions.EmpleadoPassword;
            seedOptions.ClientePassword = string.IsNullOrWhiteSpace(seedOptions.ClientePassword) ? "Cliente123!" : seedOptions.ClientePassword;
        }
        else if (string.IsNullOrWhiteSpace(seedOptions.AdminPassword) || seedOptions.AdminPassword.Length < 12)
        {
            throw new InvalidOperationException(
                "Para sembrar datos en produccion configura 'Seed:AdminPassword' con al menos 12 caracteres.");
        }

        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
        await Onyx.Api.Data.CatalogoSeeder.SeedAsync(db, hasher, seedOptions);
    }
}

app.UseForwardedHeaders();
app.UseMiddleware<SecurityHeadersMiddleware>();
app.UseExceptionHandler();
app.UseStatusCodePages();

var redirigirHttps = builder.Configuration.GetValue("Security:RedirectToHttps", true);
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();

    // En PaaS el TLS termina en el proxy de la plataforma; si el proxy ya
    // reenvia X-Forwarded-Proto=https, este redirect no hace nada. Se puede
    // apagar con Security__RedirectToHttps=false para health checks internos.
    if (redirigirHttps)
    {
        app.UseHttpsRedirection();
    }
}

// Si el frontend compilado esta en wwwroot (imagen Docker), las rutas del
// navegador (/catalogo, /admin, ...) se resuelven con index.html. Las rutas
// /api y /health nunca se reescriben.
var indexHtml = Path.Combine(
    app.Environment.WebRootPath ?? Path.Combine(app.Environment.ContentRootPath, "wwwroot"),
    "index.html");
if (File.Exists(indexHtml))
{
    app.Use(async (context, next) =>
    {
        if ((HttpMethods.IsGet(context.Request.Method) || HttpMethods.IsHead(context.Request.Method))
            && !context.Request.Path.StartsWithSegments("/api")
            && !context.Request.Path.StartsWithSegments("/health")
            && !Path.HasExtension(context.Request.Path.Value))
        {
            context.Request.Path = "/index.html";
        }

        await next();
    });
}

app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("Frontend");
// La autenticacion debe ejecutarse antes del rate limiting: las politicas
// "Pedidos"/"Resenas" particionan por usuario autenticado (ClaimTypes.NameIdentifier)
// y sin esto siempre caen en la particion por IP.
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();

// Health check basico para hosting (P-05/P-06 presto a monitoreo).
app.MapGet("/health", async (IServiceProvider sp) =>
{
    try
    {
        using var scope = sp.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<OnyxDbContext>();
        var ok = await db.Database.CanConnectAsync();
        return ok
            ? Results.Ok(new { status = "ok", db = "ok" })
            : Results.Json(new { status = "degraded", db = "unreachable" }, statusCode: 503);
    }
    catch
    {
        return Results.Json(new { status = "degraded", db = "error" }, statusCode: 503);
    }
});

app.Run();
