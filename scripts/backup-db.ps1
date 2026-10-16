<#
.SYNOPSIS
    Backup de la base de datos PostgreSQL de ÓNIX usando pg_dump.

.DESCRIPTION
    Genera un dump comprimido (custom format) de la base 'onyx_db' con fecha en el nombre,
    lo guarda en la carpeta configurada y aplica retención borrando los más antiguos.

.NOTAS
    - Requiere pg_dump en el PATH (incluido con PostgreSQL 17).
    - La contraseña se lee de variable de entorno PGPASSWORD o de .pgpass.
    - Ejecutar manualmente o programar en el Planificador de Tareas de Windows.

.PARAMETRO BackupDir
    Carpeta destino de los backups. Por defecto: D:\Backups\Onyx

.PARAMETRO RetentionDays
    Días a conservar. Por defecto: 14.

.PARAMETRO DbName
    Nombre de la base de datos. Por defecto: onyx_db.

.PARAMETRO DbHost
    Host de PostgreSQL. Por defecto: localhost.

.PARAMETRO DbPort
    Puerto de PostgreSQL. Por defecto: 5432.

.PARAMETRO DbUser
    Usuario de PostgreSQL. Por defecto: onyx_app.

.EJEMPLO
    .\backup-db.ps1 -BackupDir "D:\Backups\Onyx" -RetentionDays 30
#>

param(
    [string]$BackupDir = "D:\Backups\Onyx",
    [int]$RetentionDays = 14,
    [string]$DbName = "onyx_db",
    [string]$DbHost = "localhost",
    [int]$DbPort = 5432,
    [string]$DbUser = "onyx_app"
)

# Verificar que pg_dump existe
$pgDump = Get-Command pg_dump -ErrorAction SilentlyContinue
if (-not $pgDump) {
    Write-Error "pg_dump no encontrado en el PATH. Instala PostgreSQL 17 o agrega su carpeta bin al PATH."
    exit 1
}

# Crear carpeta de backup si no existe
if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
    Write-Host "Carpeta de backup creada: $BackupDir"
}

# Nombre de archivo con timestamp (YYYYMMDD_HHMMSS)
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $BackupDir "onyx_db_$timestamp.dump"

Write-Host "Iniciando backup de '$DbName' a '$backupFile'..."

# Ejecutar pg_dump en formato custom (-Fc), comprimido (-Z 6)
# --no-owner y --no-privileges facilitan restaurar en otro servidor/usuario
$exitCode = pg_dump -h $DbHost -p $DbPort -U $DbUser -d $DbName `
    -Fc -Z 6 --no-owner --no-privileges -f $backupFile

if ($LASTEXITCODE -ne 0) {
    Write-Error "pg_dump falló con código de salida $LASTEXITCODE."
    if (Test-Path $backupFile) { Remove-Item $backupFile -Force }
    exit $LASTEXITCODE
}

$sizeMB = [math]::Round((Get-Item $backupFile).Length / 1MB, 2)
Write-Host "Backup completado: $backupFile ($sizeMB MB)"

# Retención: borrar backups más antiguos que $RetentionDays
$cutoff = (Get-Date).AddDays(-$RetentionDays)
$oldBackups = Get-ChildItem $BackupDir -Filter "onyx_db_*.dump" | Where-Object { $_.LastWriteTime -lt $cutoff }
foreach ($old in $oldBackups) {
    Remove-Item $old.FullName -Force
    Write-Host "Eliminado backup antiguo: $($old.Name)"
}

Write-Host "Proceso finalizado."