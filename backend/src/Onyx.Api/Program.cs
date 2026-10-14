using Microsoft.EntityFrameworkCore;
using Onyx.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

// Los secretos de desarrollo (cadena de conexion, claves JWT, etc.) se guardan
// fuera del repositorio con user-secrets. Cargarlos siempre permite que las
// herramientas de EF (dotnet ef) tambien los vean.
builder.Configuration.AddUserSecrets<Program>(optional: true);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var connectionString = builder.Configuration.GetConnectionString("Onyx")
    ?? throw new InvalidOperationException(
        "Falta la cadena de conexion 'ConnectionStrings:Onyx'. Configurala con user-secrets.");

builder.Services.AddDbContext<OnyxDbContext>(options =>
    options.UseNpgsql(connectionString)
           .UseSnakeCaseNamingConvention());

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
