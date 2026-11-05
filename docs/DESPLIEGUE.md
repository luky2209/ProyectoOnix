# Guía de Despliegue — ÓNIX

Documento vivo para llevar la tienda ÓNIX de local a producción. Cubre variables de entorno, HTTPS/HSTS, secretos, migraciones y candidatos de hosting.

---

## 1. Arquitectura objetivo

```
┌─────────────────┐     HTTPS      ┌─────────────────┐
│   Navegador     │ ─────────────► │  Frontend (Vercel/Netlify/Cloudflare Pages)  │
│   (cliente)     │ ◄───────────── │  Static files + SPA fallback                │
└─────────────────┘                └────────┬────────┘
                                            │ API calls (CORS)
                                            ▼
                                    ┌─────────────────┐
                                    │  Backend API    │
                                    │  (Render/Railway/  │
                                    │   Fly.io + PostgreSQL) │
                                    └────────┬────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │  PostgreSQL 17  │
                                    │  (managed)      │
                                    └─────────────────┘
```

- **Frontend**: build estático (`npm run build` → carpeta `dist/`) servido por CDN.
- **Backend**: contenedor Docker o proceso .NET en PaaS, con base de datos gestionada.
- **Base de datos**: PostgreSQL gestionado (Railway, Render, Neon, Supabase, Azure, AWS RDS).
- **Secretos**: **nunca en el repo**. Variables de entorno en la plataforma + user-secrets local.

---

## 2. Variables de entorno requeridas

### Backend (Onyx.Api)

| Variable | Descripción | Ejemplo / Nota |
|----------|-------------|----------------|
| `ConnectionStrings__Onyx` | Cadena de conexión PostgreSQL | Acepta el formato Npgsql (`Host=...;Database=...;Username=...;Password=...;SSL Mode=Require`) **o** la URI `postgresql://usuario:clave@host/db?sslmode=require` que entrega Neon, sin convertirla. |
| `Jwt__SecretKey` | Clave firma JWT (mín. 32 chars) | Generar: `openssl rand -base64 48` |
| `Jwt__Issuer` | Emisor del token | `https://api.tudominio.com` |
| `Jwt__Audience` | Audiencia del token | `https://tudominio.com` |
| `Auth__FrontendOrigin` | Origen del frontend | Opcional en Render: si no se carga (o queda en `localhost`), el backend usa `RENDER_EXTERNAL_URL`. Un dominio propio se carga explícito, sin barra final. |
| `Smtp__Host` | Servidor SMTP (producción) | `smtp.sendgrid.net` / `smtp.mailgun.org` |
| `Smtp__Port` | Puerto SMTP | `587` |
| `Smtp__User` | Usuario SMTP | `apikey` (SendGrid) |
| `Smtp__Pass` | Contraseña/API key SMTP | `SG.xxx...` |
| `Smtp__FromEmail` | Remitente | `noreply@tudominio.com` |
| `Smtp__FromName` | Nombre remitente | `ÓNIX Tienda` |
| `Turnstile__SiteKey` | Clave pública Turnstile | `0x4AAAAA...` (pública, no es secreto) |
| `Turnstile__SecretKey` | Clave secreta Turnstile | `0x4AAAAA...` **(secreto)**. Si se deja vacía, funciona el honeypot. |
| `Database__ApplyMigrationsOnStartup` | Aplica migraciones al arrancar | `true` **solo en el primer deploy** de una base nueva. |
| `Database__SeedDemoData` | Carga catálogo/usuarios de ejemplo | `true` **solo en el primer deploy** de una base nueva. |
| `Seed__AdminPassword` | Clave inicial del administrador | **Obligatoria** si `SeedDemoData=true`; mínimo 12 caracteres. |
| `Seed__CreateDemoUsers` | Crea empleado/cliente demo | `false` en producción (por defecto). |
| `ForwardedHeaders__TrustProxy` | Confía en el proxy del PaaS | `true` en Render (un solo salto). |
| `Security__RedirectToHttps` | Redirige HTTP→HTTPS desde la app | `false` en Render: el TLS lo termina el edge. |
| `ASPNETCORE_ENVIRONMENT` | Entorno | `Production` |
| `ASPNETCORE_URLS` | URLs que escucha la app | El contenedor respeta `PORT`; por defecto `http://0.0.0.0:10000`. |

### Frontend (build time → inyectadas en `dist/`)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | URL base de la API | Vacía o sin definir = **mismo origen** (la API sirve el frontend). Para separar frontend/API, poner la URL completa. |
| `VITE_TURNSTILE_SITE_KEY` | Clave pública Turnstile | `0x4AAAAA...` |
| `VITE_NOINDEX` | Evita indexación en buscadores | `true` en la demo pública (muestra el banner de staging). |

> **Nota:** En Vite, las variables `VITE_*` se incrustan en el bundle al hacer `npm run build`. No son secretos.

---

## 3. Secretos fuera del repo

| Entorno | Dónde viven |
|---------|-------------|
| **Local (dev)** | `dotnet user-secrets` (backend) / `.env` en `.gitignore` (frontend) |
| **CI/CD (GitHub Actions)** | Repository/Environment **Secrets** |
| **Producción (PaaS)** | Variables de entorno de la plataforma (Render: *Environment Variables*, Railway: *Variables*, Fly.io: `fly secrets set`) |

**Regla de oro:** Si un valor cambia entre entornos o es sensible → variable de entorno. No commitees `appsettings.Production.json` ni `.env`.

---

## 4. HTTPS, HSTS y cabeceras de seguridad

El backend ya incluye `SecurityHeadersMiddleware` con:
- `Content-Security-Policy`: usa una política **estricta** (`default-src 'none'`) para `/api/*` y `/health`, y la política de la app React para las rutas HTML cuando el mismo servicio entrega el frontend.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (cámara, micrófono, geolocalización desactivadas)

**En producción (`ASPNETCORE_ENVIRONMENT=Production`):**
- `app.UseHsts()` → envía `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `app.UseHttpsRedirection()` → fuerza HTTPS si `Security:RedirectToHttps` es `true` (por defecto). En Render se pone en `false` porque el TLS termina en el edge y los health checks internos usan HTTP.

**Configurar `ForwardedHeaders` para tu proxy:**

En Render/Railway se activa con `ForwardedHeaders__TrustProxy=true`. El código confía en **un solo salto** (`ForwardLimit = 1`), así el rate limiting ve la IP real del cliente y no la del proxy:

```csharp
// Ya está implementado en Program.cs; se activa con la variable de entorno.
if (builder.Configuration.GetValue<bool>("ForwardedHeaders:TrustProxy"))
{
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
    options.ForwardLimit = 1;
}
```

---

## 5. Migraciones de base de datos en despliegue

**Opción A: Al arrancar la app (recomendada para la demo)**
- En **Development** se aplican migraciones y se cargan los datos de ejemplo siempre.
- En **Production** no se toca la base salvo que se activen explícitamente:
  - `Database__ApplyMigrationsOnStartup=true` → `db.Database.MigrateAsync()`.
  - `Database__SeedDemoData=true` → catálogo, cupones y usuarios de ejemplo.
- Si `SeedDemoData=true` en producción, `Seed__AdminPassword` es obligatoria (mínimo 12 caracteres). La clave demo `Admin123!` **no** se usa nunca en producción.
- Después del primer deploy conviene poner ambas banderas en `false` para que un reinicio no vuelva a tocar la base.

**Opción B: Comando manual (recomendado para control)**
```bash
# En el servidor o contenedor de despliegue
dotnet ef database update --project src/Onyx.Infrastructure --startup-project src/Onyx.Api
```

**Opción C: Job de migración en CI/CD (GitHub Actions / Render / Railway)**
- Render: *Pre-Deploy Command* → `dotnet ef database update ...`
- Railway: *Release Phase* → mismo comando.
- Fly.io: `release_command` en `fly.toml`.

**Rollback:** `dotnet ef database update <MigrationNameAnterior>`.

---

## 6. Candidatos de hosting (gratis / baratos para empezar)

| Componente | Opción recomendada | Free tier / Precio aprox. | Notas |
|------------|-------------------|---------------------------|-------|
| **Demo completa** | **Render (Docker) + Neon** | USD 0 | Un solo servicio sirve React + API + imágenes. Neon aporta PostgreSQL gratis. |
| **Backend + DB** | Railway | $5/mes (incluye DB) | Docker nativo, Postgres gestionado, variables de entorno, deploy desde GitHub. |
| **Backend + DB** | Render | Free tier | El web service se duerme tras ~15 min sin tráfico; el primer acceso tarda 30–60 s. |
| **Backend + DB** | Fly.io | Free allowance (3 VMs shared-cpu) | Más control, `fly.toml`, Postgres cluster propio. |
| **Frontend** | Vercel / Netlify / Cloudflare Pages | Free | Solo si se separa el frontend. Ojo: la cookie de refresh es `SameSite=Strict`, así que un dominio distinto rompe el login. |

**Para la demo pública elegida:** **Render + Neon con un solo servicio**. El `Dockerfile` de la raíz compila React, lo copia a `wwwroot` y publica la API; el mismo dominio entrega todo. No hay CORS ni cookies cruzadas.

---

## 7. Despliegue demo gratis (Render + Neon, un solo servicio)

### 7.1 Preparar el repo
1. `backend/` y `frontend/` en la raíz del repo.
2. El `Dockerfile` y `.dockerignore` de la raíz ya hacen el build completo.
3. `.gitignore` cubre `appsettings.Development.json`, `frontend/.env` y las imágenes subidas por el admin.
4. Pushear a `main` en GitHub (`luky2209/ProyectoOnix`).

### 7.2 Neon (PostgreSQL gratis)
1. Crear cuenta en <https://neon.com> con GitHub.
2. **New Project** → nombre `onyx`, región cercana (US East / Ohio sirve).
3. En **Connect**, copiar la cadena de conexión. Neon entrega una URI:
   `postgresql://usuario:clave@host/neondb?sslmode=require`
   - Destildar **Connection pooling**: la conexión directa funciona mejor para las
     migraciones. Si el host incluye `-pooler`, está usando la conexión *pooled*.
   - El backend acepta esa URI **tal cual**: no hace falta convertirla. (Si se
     prefiere el formato Npgsql, `scripts\neon-a-npgsql.bat` la convierte y la deja
     en el portapapeles.)
4. No hace falta crear tablas: el backend las crea en el primer deploy con las banderas de la sección 5.

### 7.3 Render (un solo Web Service)

**Camino recomendado: Blueprint.** El repo incluye `render.yaml`, que describe el
servicio y sus variables. Render lo lee y crea todo solo, sin cargar variables a mano.

1. Crear cuenta en <https://render.com> con GitHub y autorizar el repo `ProyectoOnix`.
2. **New +** → **Blueprint** → elegir `ProyectoOnix` → **Connect**.
3. Render muestra el servicio `onyx-demo` y pide **solo dos valores**:
   - `ConnectionStrings__Onyx`: pegar la URI de Neon (paso 7.2).
   - `Seed__AdminPassword`: una clave de al menos 12 caracteres para el admin.
   El resto (clave JWT, migraciones del primer arranque, proxy, TLS) ya viene definido.
4. **Apply** / **Create**. Render construye la imagen (React + .NET) y la arranca.
5. Cuando termine, abrir `https://<servicio>.onrender.com/health`. Debe responder `{"status":"ok"}`.
6. Entrar a `/ingresar` con `admin@onyx.local` y la clave de `Seed__AdminPassword`.
7. **Después del primer deploy**, poner `Database__ApplyMigrationsOnStartup` y
   `Database__SeedDemoData` en `false` dentro de `render.yaml`, y hacer commit + push.
   Render redeploya solo y un reinicio ya no toca la base.

**Alternativa manual** (si no se usa el Blueprint): **New +** → **Web Service** →
conectar el repo. Configuración:
- **Name**: `onyx-demo` · **Language**: `Docker` · **Branch**: `main`
- **Dockerfile Path**: `./Dockerfile` · **Instance Type**: `Free`
- **Health Check Path**: `/health` · puerto: el de Render (`10000`; el contenedor respeta `PORT`).
- **Environment Variables**:

  | Variable | Valor |
  |----------|-------|
  | `ConnectionStrings__Onyx` | URI de Neon o cadena Npgsql (paso 7.2). |
  | `Jwt__SecretKey` | Clave aleatoria de 48+ caracteres. **No** reutilizar la local. |
  | `Seed__AdminPassword` | Clave fuerte para `admin@onyx.local` (mínimo 12 caracteres). |
  | `Database__ApplyMigrationsOnStartup` | `true` en el primer deploy. |
  | `Database__SeedDemoData` | `true` en el primer deploy. |
  | `Seed__CreateDemoUsers` | `false` (así no se crean empleado/cliente con claves conocidas). |
  | `ForwardedHeaders__TrustProxy` | `true`. |
  | `Security__RedirectToHttps` | `false` (Render termina el TLS). |
  | `Auth__FrontendOrigin` | Opcional: si se omite, se usa `RENDER_EXTERNAL_URL`. |
  | `Turnstile__SiteKey` / `Turnstile__SecretKey` | **Dejar vacías** en la demo inicial (modo honeypot). Si se pone solo la secreta, el login falla. |
  | `Smtp__*` | Opcional. Sin SMTP, el link de verificación queda en los logs de Render. |


### 7.4 Verificación post-deploy
- `/` y `/catalogo` cargan la tienda (si se refresca `/catalogo`, no debe dar 404).
- `/api/productos` devuelve JSON y `/api/no-existe` devuelve 404 (no el HTML).
- Login de admin, panel `/admin`, carrito y checkout simulado.
- La cookie `refreshToken` aparece como `HttpOnly; Secure; SameSite=Strict`.
- `/health` responde 200 y no redirige a HTTPS.

### 7.5 Limitaciones del plan gratis
- **Cold start**: tras ~15 min sin tráfico, Render duerme el servicio; el primer acceso tarda 30–60 s. UptimeRobot (gratis) puede hacer un ping cada 10 min para mantenerlo despierto.
- **Imágenes subidas por el admin**: se guardan en el sistema de archivos del contenedor y se pierden al redeployar. El catálogo inicial usa SVGs versionados, así que la demo siempre tiene imágenes.
- **Mails**: sin SMTP, el link de verificación se imprime en los logs de Render. Para mails reales, crear una cuenta gratis en Brevo y cargar `Smtp__*`.
- **Turnstile**: para activarlo hace falta cargar la site key en el build del frontend (build arg `VITE_TURNSTILE_SITE_KEY`) y la secret key en Render, además de agregar el dominio en Cloudflare. Mientras tanto queda el honeypot.
- **Neon free**: se suspende por inactividad y despierta solo; alcanza para la demo.

### 7.6 Alternativa: frontend separado (Railway + Vercel)
Solo si más adelante se quiere CDN para el frontend. **No** es la ruta de la demo actual: al quedar en otro dominio, la cookie `SameSite=Strict` no se envía y el login se rompe. Para que funcione habría que cambiar la cookie a `SameSite=None; Secure`, habilitar CORS exacto y revisar CSRF. Pasos generales:
1. Railway: servicio backend con `Dockerfile` propio + PostgreSQL; `Auth__FrontendOrigin` = URL de Vercel.
2. Vercel: root `frontend/`, `VITE_API_BASE_URL` = URL de Railway.
3. Agregar el dominio de Vercel en Cloudflare Turnstile.
4. Dominio propio: `CNAME www → cname.vercel-dns.com` y `CNAME api → <backend>.railway.app`.

---

## 8. Checklist pre-lanzamiento (Definition of Done Fase 5)

- [x] **Turnstile real** configurado en registro, login y contacto (modo degradado sin claves).
- [x] **Backups** script `scripts/backup-db.ps1` + doc `docs/RESTAURACION_DB.md` + instrucciones Task Scheduler.
- [x] **Dependencias vulnerables**: `dotnet list package --vulnerable` (0) y `npm audit` (0).
- [x] **Guía de despliegue** este documento (`docs/DESPLIEGUE.md`).
- [x] **HTTPS/HSTS** configurado (middleware + `UseHsts`/`UseHttpsRedirection` en Production).
- [x] **Secretos fuera del repo** (user-secrets local, variables de entorno en PaaS).
- [x] **CSP** ajustado para dominios de producción (revisar `img-src`, `script-src` si usas CDN).
- [x] **Puntitos de notificación** en panel admin (pedidos/mensajes/resenas).
- [x] **Tests**: `dotnet test` (45/45 OK) + `npm run build` + `npm run lint` (solo warnings preexistentes).
- [x] **README.md**, `docs/PLAN.md`, `docs/SESIONES.md` actualizados con estado Fase 5.

---

## 9. Rollback rápido

| Qué falla | Acción |
|-----------|--------|
| Build roto (React o .NET) | En Render: **Manual Deploy** del commit anterior, o `git revert` + push. |
| Migración DB falla | Revisar logs de Render. Con Neon: `dotnet ef database update <MigrationAnterior>` desde local apuntando a la base. |
| Config env incorrecta | Editar variables en Render → **Manual Deploy** (los cambios de env reinician el servicio). |
| Login roto tras deploy | Verificar que `Seed__AdminPassword` sea la usada y que Turnstile no tenga solo la secret key. `Auth__FrontendOrigin` se deduce de `RENDER_EXTERNAL_URL` salvo que se cargue un dominio propio. |
| Certificado TLS | Render lo gestiona en el edge; no hace falta configurar nada. |

---

## 10. Costes estimados (mensuales, USD)

| Concepto | Free tier | Pequeño tráfico |
|----------|-----------|-----------------|
| Render Web Service (Docker) | 750 h/mes gratis (duerme por inactividad) | USD 7/mes |
| Neon PostgreSQL | Free (0.5 GB, se suspende por inactividad) | USD 19/mes |
| Frontend | Incluido en el mismo servicio | — |
| Dominio .com | — | USD 10–15/año |
| SMTP (Brevo) | 300 mails/día gratis | USD 0–15 |

**Total realista para la demo:** **USD 0/mes**. Para producción real: **USD 7–26/mes** + dominio.

---

## 11. Próximos pasos post-lanzamiento

1. **Monitoring**: Añadir `Serilog` + Seq/Elastic o `dotnet-counters` + Prometheus/Grafana.
2. **Alertas**: Uptime (UptimeRobot gratis), errores (Sentry free tier).
3. **CDN imágenes**: Mover `wwwroot/images/productos` a blob storage (Cloudflare R2, AWS S3, Azure Blob) + URL firmadas.
4. **Rate limiting distribuido**: Redis (Railway/Render lo ofrecen) para `IPRateLimiter` compartido entre instancias.
5. **CI/CD**: GitHub Actions que corra `dotnet build`, `dotnet test`, `npm run build`, `npm run lint` en cada PR.

---

## 12. Hardening de base de datos y red (Fase C)

### 12.1 Base de datos no expuesta al mundo

- La base PostgreSQL **nunca** debe quedar con el puerto `5432` abierto a Internet.
- Usar red privada del PaaS (Railway/Render/Fly) o VPC con allowlist de IPs del backend.
- Si usas Supabase/Neon: desactivar el acceso público (IP allowlist o private endpoint) y exigir
  `SSL Mode=Require;Trust Server Certificate=false` (o la CA correspondiente) en `ConnectionStrings__Onyx`.
- Crear un usuario dedicado `onyx_app` con permisos solo sobre `onyx_db` (no usar `postgres`/superuser en la app).
- Rotar la contraseña después del primer despliegue y guardarla solo en variables de entorno.

### 12.2 Secretos: nada sensible en el frontend

Los únicos valores que pueden vivir en el frontend son los **públicos por diseño**:
- `VITE_API_BASE_URL` (URL de la API)
- `VITE_TURNSTILE_SITE_KEY` (clave pública de Turnstile)

Todo lo demás (`Jwt__SecretKey`, `ConnectionStrings__Onyx`, `Turnstile__SecretKey`,
`Smtp__Pass`, etc.) vive **solo** en variables de entorno del backend o user-secrets.

**Auditoría rápida (correr antes de cada deploy):**

Script disponible: `scripts/audit-secretos.ps1`.

```powershell
# 1. Variables de entorno del frontend: no deben tener otros nombres VITE_ sensibles.
Select-String -Path frontend\.env -Pattern "VITE_" 

# 2. Revisar el bundle por tokens accidentales (no debe haber "Secret", "Password", "ConnString").
Select-String -Path frontend/dist/assets/*.js -Pattern "Secret|Password|ConnString" 

# 3. Backend: verificar que no haya secretos en appsettings.json ni en el repo.
git grep -n "Password=\|SecretKey=\|postgresql://" -- "*.json" "*.cs" "*.env" 2>$null
```

### 12.3 Cabeceras y proxies

- `ForwardedHeaders` configurado. En Render se activa con `ForwardedHeaders__TrustProxy=true`
  (`ForwardLimit = 1`) para que `RemoteIpAddress` sea la IP real del cliente y el rate limiting
  no comparta un solo cupo entre todos.
- Mantener `SecurityHeadersMiddleware` (CSP por tipo de ruta, nosniff, X-Frame-Options, etc.) en Production.
- Si se separa el frontend en otro dominio, revisar la cookie `SameSite=Strict` antes de cambiar nada.

### 12.4 Respaldos y recuperación
- Programar `scripts/backup-db.ps1` en el Task Scheduler del servidor (ver `docs/RESTAURACION_DB.md`).
- Validar un restore en staging cada mes.

---

*Fase C (hardening de base de datos, red y secretos) incorporada al documento.*