<#
.SYNOPSIS
    Auditoria rapida de secretos para el frontend y el backend de ONIX.

.DESCRIPTION
    Verifica que el frontend solo exponga claves publicas (VITE_*) y que no haya
    secretos obvios en appsettings o en archivos versionados.

.NOTAS
    - Es una auditoria "best effort" para correr antes de cada deploy.
    - No reemplaza una revision humana de variables de entorno.
#>

$errores = 0

Write-Host "=== Auditoria de secretos - ONIX ===" -ForegroundColor Cyan

# 1. Variables de entorno del frontend: solo las publicas por diseno.
if (Test-Path "frontend\.env") {
    $envFront = Get-Content "frontend\.env"
    $sospechosos = $envFront | Where-Object { $_ -match "VITE_" -and $_ -notmatch "VITE_API_BASE_URL|VITE_TURNSTILE_SITE_KEY|VITE_NOINDEX" }
    if ($sospechosos) {
        Write-Host "ADVERTENCIA: variables VITE_ no reconocidas en frontend/.env:" -ForegroundColor Yellow
        $sospechosos | ForEach-Object { Write-Host "  $_" }
        $errores++
    } else {
        Write-Host "OK: solo variables VITE_ publicas por diseno." -ForegroundColor Green
    }
} else {
    Write-Host "INFO: no existe frontend/.env (se usan defaults)." -ForegroundColor Gray
}

# 2. Buscar claves obvias en archivos versionados (excluyendo user-secrets).
$patron = 'Password=|SecretKey=|postgresql://|postgres://' 
$archivos = Get-ChildItem -Path . -Recurse -Include *.json,*.cs,*.env,*.yml,*.yaml |
    Where-Object { $_.FullName -notmatch '\\obj\\|\\bin\\|\.git\\' }
$matches = $archivos | Select-String -Pattern $patron
if ($matches) {
    Write-Host "ADVERTENCIA: se encontraron posibles secretos en el repo:" -ForegroundColor Yellow
    $matches | ForEach-Object { Write-Host "  $($_.Path):$($_.LineNumber) $($_.Line)" }
    $errores++
} else {
    Write-Host "OK: no se encontraron secretos obvios versionados." -ForegroundColor Green
}

# 3. Verificar bundle del frontend por accidentes (si existe dist).
if (Test-Path "frontend\dist") {
    $bundleMatches = Get-ChildItem "frontend\dist\assets\*.js" | Select-String -Pattern "SecretKey|ConnectionStrings|Password="
    if ($bundleMatches) {
        Write-Host "ERROR: el bundle del frontend contiene posibles secretos." -ForegroundColor Red
        $errores++
    } else {
        Write-Host "OK: el bundle del frontend no contiene secretos obvios." -ForegroundColor Green
    }
} else {
    Write-Host "INFO: no hay build (frontend/dist). Correr 'npm run build' primero." -ForegroundColor Gray
}

Write-Host ""
if ($errores -eq 0) {
    Write-Host "Auditoria OK: 0 hallazgos." -ForegroundColor Green
    exit 0
} else {
    Write-Host "Auditoria con $errores hallazgo(s). Revisar antes de desplegar." -ForegroundColor Yellow
    exit 1
}
