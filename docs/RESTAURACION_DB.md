# Restauración de base de datos PostgreSQL — ÓNIX

Este documento explica cómo restaurar un backup generado con `scripts/backup-db.ps1`.

---

## Requisitos

- PostgreSQL 17 (o compatible) instalado y en el PATH (`pg_restore`, `psql`, `createdb`, `dropdb`).
- Acceso al servidor donde se restaurará (local o remoto).
- Un archivo de backup `.dump` (formato *custom* de pg_dump).

---

## Restauración completa (base de datos nueva)

Útil para: **despliegue inicial**, **migración a otro servidor**, **entorno de staging**.

```powershell
# Variables (ajusta según tu entorno)
$DbName   = "onyx_db"
$DbHost   = "localhost"
$DbPort   = 5432
$DbUser   = "onyx_app"
$BackupFile = "D:\Backups\Onyx\onyx_db_20261015_030000.dump"

# 1. (Opcional) Eliminar base existente si ya existe y quieres partir de cero
#    ¡OJO: esto BORRA todo!
# dropdb -h $DbHost -p $DbPort -U $DbUser $DbName

# 2. Crear base de datos vacía con el owner correcto
createdb -h $DbHost -p $DbPort -U $DbUser -O $DbUser $DbName

# 3. Restaurar el dump (formato custom)
#    -j N  usa N trabajos en paralelo (acelera en tablas grandes)
#    --no-owner --no-privileges  ignora dueños/permisos originales (útil al cambiar de servidor)
pg_restore -h $DbHost -p $DbPort -U $DbUser -d $DbName `
    -j 4 --no-owner --no-privileges $BackupFile
```

> **Nota:** Si la base ya existe y tiene datos, `pg_restore` fallará por claves duplicadas. En ese caso usa la opción *solo datos* abajo.

---

## Restauración solo datos (mantener esquema actual)

Útil para: **cargar datos de producción en staging**, **recuperar datos borrados por error**.

```powershell
pg_restore -h $DbHost -p $DbPort -U $DbUser -d $DbName `
    -j 4 --no-owner --no-privileges --data-only $BackupFile
```

---

## Restauración de una sola tabla

```powershell
pg_restore -h $DbHost -p $DbPort -U $DbUser -d $DbName `
    --table=Producto --data-only $BackupFile
```

---

## Verificar contenido de un backup sin restaurar

```powershell
# Listar tablas y objetos contenidos
pg_restore -l $BackupFile

# Ver SQL de creación de esquema (sin datos)
pg_restore --schema-only $BackupFile | head -100
```

---

## Automatizar en el Planificador de Tareas de Windows

1. Abre **Task Scheduler** (`taskschd.msc`).
2. **Create Basic Task** → Nombre: "Backup ÓNIX DB" → Trigger: Daily a las 03:00.
3. Action: **Start a Program**.
   - Program: `powershell.exe`
   - Arguments: `-ExecutionPolicy Bypass -File "D:\ProyectoPaginaWeb\scripts\backup-db.ps1"`
   - Start in: `D:\ProyectoPaginaWeb\scripts`
4. **Finish** → propiedades de la tarea → **Run whether user is logged on or not** → **Run with highest privileges**.
5. En la pestaña **Settings**, desmarca "Stop the task if it runs longer than 3 days".

> **Importante:** El usuario que ejecute la tarea debe tener acceso a la variable de entorno `PGPASSWORD` (o usar `.pgpass` en `%APPDATA%\postgresql\pgpass.conf`).

---

## Variables de entorno para contraseña (no hardcodear)

En el servidor donde corre el backup/restauración, define `PGPASSWORD` como variable de entorno de **sistema** (o del usuario que ejecuta la tarea):

```powershell
[Environment]::SetEnvironmentVariable("PGPASSWORD", "tu_contraseña_postgres", "Machine")
```

O usa el archivo `.pgpass` (formato: `host:port:db:user:pass`) con permisos 600.

---

## Solución de problemas comunes

| Error | Causa | Solución |
|-------|-------|----------|
| `pg_restore: error: could not connect to server` | PostgreSQL no corre o host/puerto incorrecto | Verifica servicio `postgresql-x64-17` y `pg_hba.conf` |
| `permission denied for database` | Usuario sin permisos | Conéctate como `postgres` y haz `GRANT ALL ON DATABASE onyx_db TO onyx_app;` |
| `pg_restore: error: could not execute query: ERROR: duplicate key` | Datos ya existen en la tabla | Usa `--data-only` con `--clean` o vacía la tabla antes (`TRUNCATE ... CASCADE`) |
| `could not open output file` | Carpeta de backup sin permisos | Ejecuta PowerShell como admin o da permisos de escritura a la carpeta |