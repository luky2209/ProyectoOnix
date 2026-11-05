<#
.SYNOPSIS
    Convierte la URI de conexion de Neon al formato Npgsql que usa ONIX.

.DESCRIPTION
    Neon entrega una URI "postgresql://...". Npgsql no la acepta directamente.
    Este script toma la URI del portapapeles (o del parametro -Uri) y deja en el
    portapapeles la cadena:
        Host=...;Port=...;Database=...;Username=...;Password=...;SSL Mode=Require

.EXAMPLE
    Copiar la URI en Neon y ejecutar: .\scripts\neon-a-npgsql.ps1
#>
param([string]$Uri)

if (-not $Uri) {
    $Uri = Get-Clipboard -Raw
}

$Uri = $Uri.Trim()
if (-not $Uri.StartsWith("postgresql://") -and -not $Uri.StartsWith("postgres://")) {
    throw "Copia primero la URI de Neon (empieza con postgresql://)."
}

$u = [Uri]$Uri
$userInfo = $u.UserInfo -split ":", 2
if ($userInfo.Count -ne 2) {
    throw "La URI no tiene usuario y contrasena."
}

$port = if ($u.Port -gt 0) { $u.Port } else { 5432 }
$database = $u.AbsolutePath.TrimStart("/")
$username = [Uri]::UnescapeDataString($userInfo[0])
$password = [Uri]::UnescapeDataString($userInfo[1])

$cs = "Host=$($u.Host);Port=$port;Database=$database;Username=$username;Password=$password;SSL Mode=Require"

Set-Clipboard -Value $cs
Write-Host ""
Write-Host "Cadena Npgsql copiada al portapapeles:" -ForegroundColor Green
Write-Host $cs
Write-Host ""
Write-Host "Pegala en Render como ConnectionStrings__Onyx." -ForegroundColor Cyan
