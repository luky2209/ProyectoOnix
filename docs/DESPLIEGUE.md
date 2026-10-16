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
| `ConnectionStrings__Onyx` | Cadena de conexión PostgreSQL | `Host=...;Database=onyx_db;Username=...;Password=...;SSL Mode=Require;Trust Server Certificate=true` |
| `Jwt__SecretKey` | Clave firma JWT (mín. 32 chars) | Generar: `openssl rand -base64 48` |
| `Jwt__Issuer` | Emisor del token | `https://api.tudominio.com` |
| `Jwt__Audience` | Audiencia del token | `https://tudominio.com` |
| `Auth__FrontendOrigin` | Origen del frontend para CORS | `https://tudominio.com` |
| `Smtp__Host` | Servidor SMTP (producción) | `smtp.sendgrid.net` / `smtp.mailgun.org` |
| `Smtp__Port` | Puerto SMTP | `587` |
| `Smtp__User` | Usuario SMTP | `apikey` (SendGrid) |
| `Smtp__Pass` | Contraseña/API key SMTP | `SG.xxx...` |
| `Smtp__FromEmail` | Remitente | `noreply@tudominio.com` |
| `Smtp__FromName` | Nombre remitente | `ÓNIX Tienda` |
| `Turnstile__SiteKey` | Clave pública Turnstile | `0x4AAAAA...` (pública, no es secreto) |
| `Turnstile__SecretKey` | Clave secreta Turnstile | `0x4AAAAA...` **(secreto)** |
| `ASPNETCORE_ENVIRONMENT` | Entorno | `Production` |
| `ASPNETCORE_URLS` | URLs que escucha la app | `http://0.0.0.0:8080` (Render/Railway) o `http://+:80` |

### Frontend (build time → inyectadas en `dist/`)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | URL base de la API | `https://api.tudominio.com` |
| `VITE_TURNSTILE_SITE_KEY` | Clave pública Turnstile | `0x4AAAAA...` |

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
- `Content-Security-Policy` (restrictivo, ajustar `img-src` si usas CDN de imágenes)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (cámara, micrófono, geolocalización desactivadas)

**En producción (`ASPNETCORE_ENVIRONMENT=Production`):**
- `app.UseHsts()` → envía `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `app.UseHttpsRedirection()` → fuerza HTTPS (el PaaS termina TLS en el edge; la app ve HTTP interno, pero el middleware respeta `X-Forwarded-Proto` gracias a `ForwardedHeaders`).

**Configurar `ForwardedHeaders` para tu proxy:**

```csharp
// Program.cs — ajustar KnownProxies/Networks según tu proveedor
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    // Ejemplo Render/Railway: confía en el proxy interno
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
    // O bien: options.ForwardLimit = 1;
});
```

---

## 5. Migraciones de base de datos en despliegue

**Opción A: Al arrancar la app (actual, simple)**
```csharp
// Program.cs — ya está en el bloque if (app.Environment.IsDevelopment())
// En producción NO se ejecuta automáticamente.
```
> Para producción, ejecuta migraciones **una vez** antes de arrancar la app (ver Opción B/C).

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
| **Backend + DB** | **Railway** | $5/mes (incluye DB) | Docker nativo, Postgres gestionado, variables de entorno, deploy desde GitHub. |
| **Backend + DB** | **Render** | Free tier (web service + PG) | Web service se duerme tras 15 min inactividad; DB 90 días free. Buena DX. |
| **Backend + DB** | **Fly.io** | Free allowance (3 VMs shared-cpu) | Más control, `fly.toml`, Postgres cluster propio. |
| **Frontend** | **Vercel** | Free (personal) | Build automático, preview deployments, edge network. |
| **Frontend** | **Netlify** | Free | Similar a Vercel, forms, functions. |
| **Frontend** | **Cloudflare Pages** | Free ilimitado | Muy rápido, Workers para edge logic. |

**Mi sugerencia para empezar:** Railway (backend+DB) + Vercel (frontend). Un solo repo, dos proyectos vinculados a la misma rama `main`.

---

## 7. Pasos de despliegue (Railway + Vercel)

### 7.1 Preparar el repo
1. Asegúrate de que `backend/` y `frontend/` están en la raíz.
2. `.gitignore` cubre `backend/src/Onyx.Api/appsettings.Development.json`, `frontend/.env`, `backend/src/Onyx.Api/wwwroot/images/productos/*.jpg`, etc.
3. `frontend/.env.example` committeado con placeholders.

### 7.2 Railway (Backend + PostgreSQL)
1. Conecta repo en Railway → **New Project** → **Deploy from GitHub repo**.
2. Selecciona la carpeta `backend/` como root del servicio (Railway detecta `Dockerfile` o `dotnet`).
3. Añade **PostgreSQL** plugin → Railway crea `DATABASE_URL` automáticamente.
4. En *Variables*, mapea:
   - `ConnectionStrings__Onyx` = `{{DATABASE_URL}}` (Railway la inyecta)
   - `Jwt__SecretKey` = *genera uno nuevo*
   - `Jwt__Issuer` = `https://<tu-backend>.railway.app`
   - `Jwt__Audience` = `https://<tu-frontend>.vercel.app`
   - `Auth__FrontendOrigin` = `https://<tu-frontend>.vercel.app`
   - `Smtp__*` = tus credenciales SMTP reales
   - `Turnstile__SiteKey` / `Turnstile__SecretKey` = claves de Cloudflare
   - `ASPNETCORE_ENVIRONMENT` = `Production`
   - `ASPNETCORE_URLS` = `http://0.0.0.0:8080`
5. En *Settings* → *Pre-Deploy Command*: `dotnet ef database update --project src/Onyx.Infrastructure --startup-project src/Onyx.Api`
6. Deploy → espera a que termine → prueba `https://<tu-backend>.railway.app/health` (o `/api/categorias`).

### 7.3 Vercel (Frontend)
1. Importa el mismo repo en Vercel → **Root Directory**: `frontend/`.
2. Build Command: `npm run build` (detectado solo).
3. Output Directory: `dist`.
4. Environment Variables:
   - `VITE_API_BASE_URL` = `https://<tu-backend>.railway.app`
   - `VITE_TURNSTILE_SITE_KEY` = clave pública Turnstile
5. Deploy → Vercel te da `https://<tu-frontend>.vercel.app`.
6. Vuelve a Railway y actualiza `Auth__FrontendOrigin` con la URL real de Vercel.
7. En Cloudflare Turnstile, añade el dominio de Vercel a *Allowed Domains*.

### 7.4 Dominio personalizado (opcional)
- Vercel: *Settings → Domains* → añade `tudominio.com` + `www`.
- Railway: *Settings → Domains* → añade `api.tudominio.com`.
- DNS: `CNAME www → cname.vercel-dns.com`, `CNAME api → <tu-backend>.railway.app`.
- Actualiza `Auth__FrontendOrigin` y `Jwt__Issuer/Audience` con los dominios finales.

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
| Build frontend roto | `vercel rollback` o redeploy commit anterior. |
| Migración DB falla | `dotnet ef database update <MigrationAnterior>` en Railway shell. |
| Config env incorrecta | Edita variables en Railway/Vercel → redeploy automático. |
| Certificado TLS | PaaS lo gestiona; si usas Cloudflare proxy, modo "Full (strict)". |

---

## 10. Costes estimados (mensuales, USD)

| Concepto | Free tier | Pequeño tráfico |
|----------|-----------|-----------------|
| Railway (backend + 1GB PG) | 500h/mes gratis → luego $5 | $5–10 |
| Vercel (frontend) | Gratis ilimitado | Gratis |
| PostgreSQL gestionado (si no Railway) | Neon/Supabase free | $19–25 |
| Dominio .com | — | $10–15/año |
| SMTP (SendGrid/Mailgun) | 100/día gratis | $15–35 |

**Total realista para empezar:** **$0–5/mes** + dominio.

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

- `ForwardedHeaders` configurado; en producción declarar los proxies conocidos en
  `ForwardedHeadersOptions.KnownProxies` para que `RemoteIpAddress` sea el del cliente real.
- Mantener `SecurityHeadersMiddleware` (CSP, nosniff, X-Frame-Options, etc.) en Production.

### 12.4 Respaldos y recuperación
- Programar `scripts/backup-db.ps1` en el Task Scheduler del servidor (ver `docs/RESTAURACION_DB.md`).
- Validar un restore en staging cada mes.

---

*Fase C (hardening de base de datos, red y secretos) incorporada al documento.*