<#
.SYNOPSIS
    Inicia en desarrollo la API y el frontend de ONIX con un solo comando.

.DESCRIPTION
    - Abre una ventana para la API (dotnet run) en http://localhost:5272.
    - Espera a que /health responda.
    - Abre una ventana para el frontend (npm run dev) en http://localhost:5173.
    - Abre el navegador automaticamente.

.NOTAS
    - Es solo para desarrollo local. No cambia codigo ni configuracion de seguridad.
    - Para API necesitas user-secrets configurados (ConnectionStrings:Onyx y Jwt:SecretKey).
    - Para captcha real, frontend/.env debe tener VITE_TURNSTILE_SITE_KEY (opcional: vacio = modo honeypot).
#>

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "=== Iniciando ONIX (desarrollo) ===" -ForegroundColor Cyan

# 1. API
Write-Host "Levantando API en http://localhost:5272 ..."
$apiCommand = "Set-Location '$root\backend'; dotnet run --project src/Onyx.Api"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $apiCommand -WindowStyle Normal

# 2. Esperar a que la API responda (max. 60 s)
$apiUrl = "http://localhost:5272/health"
$ok = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 2
    try {
        $r = Invoke-WebRequest -Uri $apiUrl -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
        if ($r.StatusCode -eq 200) { $ok = $true; break }
    } catch { }
}
if ($ok) {
    Write-Host "API lista." -ForegroundColor Green
} else {
    Write-Host "La API no respondio a tiempo. Revisa la ventana de la API (posible error de user-secrets o DB)." -ForegroundColor Yellow
}

# 3. Frontend
Write-Host "Levantando frontend en http://localhost:5173 ..."
$frontCommand = "Set-Location '$root\frontend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontCommand -WindowStyle Normal

Start-Sleep -Seconds 4
try { Start-Process "http://localhost:5173" } catch { }

Write-Host ""
Write-Host "Listo. Cerra las ventanas de PowerShell para detener los servidores." -ForegroundColor Cyan