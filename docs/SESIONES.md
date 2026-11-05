# Registro de sesiones de trabajo

> Bitácora de lo que se hizo en cada jornada, para que el próximo agente (y el
> dueño) retomen el trabajo sin perder contexto. Lo más reciente va **arriba**.
>
> Este archivo se lee junto con `AGENTS.md` y `docs/PLAN.md`.

---

## 2026-11-05 - Fase 5 - Deploy sin friccion (Blueprint de Render + URI de Neon)

**Commits:** `d389313` (Blueprint + URI de Neon)

### Qué se hizo

- **`render.yaml` (Blueprint)**: Render crea el servicio `onyx-demo` (Docker, plan free, health check `/health`) con casi todas las variables ya cargadas. Al dueño solo le pide dos valores: `ConnectionStrings__Onyx` y `Seed__AdminPassword`; la clave JWT la genera Render (`generateValue`).
- **URI de Neon aceptada tal cual**: `ConnectionStringResolver` detecta `postgresql://...` (Neon/Supabase/Railway) y la convierte a Npgsql en memoria (host, puerto, base, credenciales y `sslmode`). Ya no hace falta pasar por `scripts\neon-a-npgsql.bat` antes de desplegar.
- **Origen del frontend automatico**: `PublicOriginResolver` usa `RENDER_EXTERNAL_URL` cuando `Auth__FrontendOrigin` falta o apunta a localhost. Un dominio propio cargado a mano sigue teniendo prioridad. Esto elimina el error tipico de copiar mal la URL (rompía CORS y la cookie `SameSite=Strict`).
- **Docs**: `docs/DESPLIEGUE.md` §2 y §7.2-7.3 reescritos con el camino del Blueprint (y la alternativa manual); `README.md` con la demo en una linea.

### Verificación

- `dotnet build` OK (0 warnings) y `dotnet test` OK (55/55, incluye 10 tests nuevos de los dos resolvers).
- No se tocó el frontend, así que no aplica `npm run build`/`lint`.
- `render.yaml` validado contra la especificación de Blueprint de Render (campos `runtime`, `dockerfilePath`, `dockerContext`, `healthCheckPath`, `autoDeployTrigger`, `generateValue`, `sync`).

### Pendiente

- El dueño crea el Blueprint en Render y pasa la URL real para verificar el deploy.
- Después del primer deploy: `Database__ApplyMigrationsOnStartup` y `Database__SeedDemoData` a `false` en `render.yaml` (commit + push; Render redeploya solo).

---

## 2026-11-05 - Fase 5 - Demo pública gratis (Render + Neon, un solo servicio)

**Commits:** `fb78efa` (despliegue demo), `5786468` (helper de Neon)

### Qué se hizo

- **Un solo servicio**: `Dockerfile` multi-stage en la raíz (Node 22 compila Vite; .NET 10 publica la API) + `.dockerignore`. Render sirve React, API e imágenes desde el mismo dominio; no hay CORS ni cookies cruzadas.
- **Arranque en producción**: migraciones y datos de ejemplo solo con `Database__ApplyMigrationsOnStartup=true` y `Database__SeedDemoData=true`. La clave del admin sale de `Seed__AdminPassword` (mínimo 12 caracteres); `Seed__CreateDemoUsers=false` evita crear empleado/cliente con claves conocidas.
- **Secretos**: se quitó `AddUserSecrets` explícito; en Development los carga `WebApplication.CreateBuilder` y en Production solo mandan las variables de entorno (antes los user-secrets pisaban las env).
- **Proxy/TLS**: `ForwardedHeaders__TrustProxy=true` confía en un solo salto (IP real para rate limiting); `Security__RedirectToHttps=false` en Render porque el TLS termina en el edge.
- **SPA + CSP**: si existe `wwwroot/index.html`, las rutas GET sin extensión (`/catalogo`, `/admin`, ...) se resuelven con `index.html`; `/api/*` y `/health` nunca se reescriben. `SecurityHeadersMiddleware` usa CSP estricta para la API y la CSP de React para las rutas HTML.
- **Frontend**: `VITE_API_BASE_URL` vacía = mismo origen (ya no rompe el build de producción). El script de tema pasó de inline a `public/theme-init.js`, así la CSP usa `script-src 'self'` sin hash (el hash anterior estaba vencido y bloqueaba el tema inicial).
- **Docs**: `docs/DESPLIEGUE.md` §6-7 reescrito con la ruta Render + Neon; `README.md` con demo online y el atajo `iniciar-dev.bat`; `scripts/neon-a-npgsql.bat` convierte la URI de Neon al formato Npgsql.

### Verificación

- `dotnet build` + `dotnet test` OK (45/45).
- `npm run build` + `npm run lint` OK (solo warnings preexistentes).
- Prueba local con `ASPNETCORE_ENVIRONMENT=Production` y `frontend/dist` copiado a `wwwroot`: `/health` 200; `/` y `/catalogo` HTML con CSP de React; `/api/productos` JSON con CSP estricta; `/api/no-existe` 404 (no devuelve el HTML); `/theme-init.js` 200.
- Prueba de siembra en un schema temporal: migraciones aplicadas, 1 usuario admin, 12 productos, login con `Seed__AdminPassword` 200 + cookie `refreshToken`, login con `Admin123!` 401. Schema temporal eliminado.

### Pendiente

- Crear cuentas de Neon y Render, desplegar y agregar la URL real al README.
- Después del primer deploy: apagar las dos banderas de migración/siembra y redeployar.
- Opcional: Turnstile real (build arg `VITE_TURNSTILE_SITE_KEY` + secret en Render + dominio en Cloudflare) y SMTP (Brevo) para mails de verificación.
- Docker no se pudo probar en esta máquina (no está instalado); la imagen la construye Render.

---

## 2026-10-16 - Homepage: piedra 3D con reflejos de prendas y tarjetas de promociones más grandes

**Commits:** `c420a21`

### Qué se hizo

- **Piedra 3D (`frontend/src/components/piedra/`)**
  - Nuevo entorno procedural de prendas (`entornoApparel.ts`) para que la piedra refleje telas colgadas en lugar de un HDRI genérico; se genera una sola vez con `PMREMGenerator` y se descarta al desmontar (cero asignaciones por cuadro).
  - Intensidad del entorno por tema en `LUCES[tema].entorno` (0.5 oscuro / 0.44 claro). En three r186 el knob efectivo es `scene.environmentIntensity`, que pisa el `envMapIntensity` del material.
  - Si el navegador pierde el contexto WebGL (`webglcontextlost`) se muestra una imagen estática en lugar de una escena rota.
- **Tarjetas de promociones (`frontend/src/app/HomePage.tsx`)**
  - Sección más ancha: `max-w-7xl` (1280 px) → `max-w-screen-2xl` (1536 px), mismos márgenes y padding horizontal.
  - Tarjetas más altas: aspecto 97:43 (2.256:1, el de la foto) → **2:1**. Se descartó 16:9: el recorte lateral dejaba afuera una prenda de la foto de remeras (medido sobre el perfil de bordes de cada imagen).
  - `object-position` propio por tarjeta: remeras al 25 % (sus prendas van del 5 % al 91 % del ancho de la foto), pantalones y bandolera centradas.
  - Separación en pantallas grandes: `lg:gap-8`.

### Verificación

- Tamaño de cada tarjeta (ancho × alto): móvil 358×179 (antes 358×159), tablet 224×112 (antes 224×99), 1440 px 437×219 (antes 389×173) y 1920 px 469×235 con la sección topeada en 1536 px.
- Sin desborde horizontal; la imagen llena su caja sin huecos; proporción exacta 2.000; hover `scale 1.02` sin mover la caja (sin saltos de layout); foco visible de 2 px; `prefers-reduced-motion` respetado; los tres destinos siguen entrando al catálogo filtrado.
- Playwright a 390 / 768 / 1440 / 1920 px, en tema claro y oscuro. `npm run build` y `npm run lint` OK (mismos avisos previos, ninguno en el código tocado).

### Pendiente

- Commit del trabajo (piedra 3D + tarjetas de promociones).
- (heredado) El destino `?busqueda=accesorio` no tiene productos en el catálogo: hoy muestra el estado vacío.

---

## 2026-10-15 - Fase 5 - Cierre (captcha Turnstile real, backups, deps y despliegue)

**Commits:** (pendiente de commit) Trabajo realizado en la sesion final de la Fase 5.

### Que se hizo

- **Captcha Turnstile real**
  - Backend: `TurnstileService` + `ITurnstileService` + `TurnstileOptions` registrados en `Program.cs` via `AddHttpClient` (timeout 5s). Valida el token contra `siteverify` en el servidor (fail closed). Modo degradado: si no hay `SecretKey`, acepta y queda el honeypot.
  - `CaptchaToken` agregado a `LoginRequest`, `RegisterRequest` y `EnviarContactoRequest` (opcional), con validacion de longitud en los validators.
  - `AuthController` y `ContactoController` verifican el captcha antes de procesar.
  - Frontend: componente `CaptchaTurnstile.tsx` (script cargado una sola vez), usado en `LoginPage.tsx` y `ContactPage.tsx`, gated por `config.turnstileSiteKey`.
  - Claves configuradas en user-secrets (`Turnstile:SiteKey`/`SecretKey`) y `frontend/.env` (`VITE_TURNSTILE_SITE_KEY`).
- **Backups de PostgreSQL**: `scripts/backup-db.ps1` (pg_dump con fecha, compresion, retencion) + `docs/RESTAURACION_DB.md` (restauracion completa/por tabla, automatizacion con Task Scheduler).
- **Dependencias**: `dotnet list package --vulnerable` = 0, `npm audit` = 0. Eliminado el warning de conflicto de versiones de `Microsoft.EntityFrameworkCore.Relational` en tests anadiendo el paquete explicito 10.0.13.
- **Despliegue**: `docs/DESPLIEGUE.md` (variables de entorno, HTTPS/HSTS, secretos, migraciones, candidatos Render/Railway + Vercel/Netlify).
- **Puntitos de notificacion** en el panel admin: `AdminNotificacionesController` + `NotificacionesAdminDto`, badges en pestañas de pedidos/mensajes/resenas con polling cada 30s y refresh al cambiar de pestaña.
- Limpieza: eliminado directorio duplicado `backend/src/Onyx.Infrastructure/Security/` (codigo muerto); corregidos caracteres corruptos en `CaptchaTurnstile.tsx`.

### Verificacion

- `dotnet build` + `dotnet test` OK (45/45).
- `npm run build` + `npm run lint` OK.
- API arranca con las claves reales y rechaza registro/login/contacto sin token valido (400 captcha invalido); modo degradado funcionando si no hay claves.

### Pendiente (para otra jornada)

Ninguno de la Fase 5. Proyecto cerrado hasta fase de despliegue real (requiere cuentas/infraestructura del dueno).

---

## 2026-10-15 - Ajustes de interfaz, correcciones de sesión y puerto de dev

**Commits:** `31050ab fix(fase1): evitar refrescos de token concurrentes que cerraban la sesion`, `48d1ce4 fix(fase4): aclarar formularios de admin y corregir acentos de la interfaz`, `0adb41f fix(dev): fijar el puerto 5173 del frontend para que coincida con el CORS de la API` (todo subido a `origin/main`, árbol de trabajo limpio).

### Qué se hizo

- **Frontend (interfaz)**
  - Formulario de productos: "Slug (URL)" pasó a "Enlace de la página", "SKU" a "Código interno" (opcional; se genera solo si se deja vacío). Cada variante muestra sus etiquetas (talle, color, precio, stock y activa), en lugar de campos sueltos sin nombre.
  - Cupones: "Código" pasó a "Código (nombre del cupón)" con ayuda y botón **"Generar"** para crear el código automáticamente, "Valor" a "Valor de descuento".
  - Reseñas: ahora se muestran como "Reseñas" (con ñ) y el formulario quedó corregido. Se arreglaron las tildes y eñes que faltaban en todo el texto visible (catálogo, carrito, checkout, ingreso, panel de admin y filtros). "Ninos" pasó a "Niños".
- **Auth (bug raíz)**
  - Al recargar la página, React StrictMode ejecutaba dos veces el efecto de arranque y pedía dos refrescos simultáneos. Como el refresh token rota en cada uso, el servidor rechazaba el segundo por reuso y revocaba la sesión.
  - Se unificó todo el refresco en `refrescarSesion()` (`frontend/src/lib/api/client.ts`), que comparte una única petición en curso (single-flight). La sesión **sobrevive a la recarga**.
- **Dev (configuración)**
  - `frontend/vite.config.ts`: se fijó `server.port = 5173` con `strictPort: true`. Así Vite nunca pasa silenciosamente a otro puerto (antes saltaba a 5174 y chocaba con `FrontendOrigin: http://localhost:5173` de CORS, dando "Failed to fetch" sin explicación).
- **Verificación**
  - Frontend: `npm run build` y `npm run lint` OK.
  - Backend: `dotnet build` y `dotnet test` (39/39 OK).
  - Playwright: catálogo carga correctamente y la sesión persiste al recargar.

### Pendiente

1. **Puntitos de notificación** en las pestañas del panel de admin (indicar si hay pedidos, mensajes o reseñas nuevas sin tener que entrar a cada pestaña).
2. **Fase 5 — Cierre:** Captcha Turnstile real (hoy hay honeypot), backups de PostgreSQL, revisión de dependencias vulnerables (`dotnet list package --vulnerable` y `npm audit`) y guía de despliegue (variables de entorno, HTTPS, secretos fuera del repo, HSTS).

---


# Registro de sesiones de trabajo

> Bitácora de lo que se hizo en cada jornada, para que el próximo agente (y el
> dueño) retomen el trabajo sin perder contexto. Lo más reciente va **arriba**.
>
> Este archivo se lee junto con `AGENTS.md` y `docs/PLAN.md`.

---

## 2026-10-15 — Fase 4 terminada (panel de administración)

**Resumen:** se completó la Fase 4 (Administración) y quedó todo commiteado.
Commit: `1bb615e feat(fase4): panel de administracion, resenas moderadas, contacto y auditoria`
(62 archivos, +5706 / -78). El árbol de trabajo quedó limpio.

### Qué se hizo

- **Backend**
  - Servicios y controllers de administración: productos, cupones, pedidos,
    usuarios, reseñas, mensajes de contacto, auditoría y subida de imágenes.
    Base común `AdminControllerBase` y DTOs/validadores propios de admin.
  - `AuditoriaService`: registra acciones sensibles en su **propio** `SaveChanges`.
  - `ContactoService` y `ResenaService` + `ResenasController`.
  - `Program.cs`: se registró `IEmailSender` (faltaba en DI — bug de raíz) y todos
    los `IAdmin*Service` / `IResenaService`.
  - **Migración `20261015030342_Fase3y4_Carrito_Admin` creada y aplicada.** Incluye
    los cambios que la Fase 3 nunca había migrado (columnas de cupones + secuencia
    `pedido_numero_seq`) y el enum `EstadoResena`, conservando las reseñas ya
    aprobadas con un `UPDATE ... CASE WHEN aprobada ...`.
  - `UploadService`: usa `IWebHostEnvironment.WebRootPath` (no
    `Directory.GetCurrentDirectory()`) y valida también AVIF por *magic bytes*.
  - `AdminProductosService`: `AsSplitQuery()` en listado/detalle (elimina el warning
    de EF por múltiples colecciones).
  - `CatalogoSeeder`: siembra cupones (`ONIX10`, `ONIX5000`) por sección, aunque los
    productos ya existan.
- **Frontend**
  - Panel admin en `src/components/admin/*` (Productos, Cupones, Pedidos, Usuarios,
    Reseñas, Mensajes, Auditoría y `comun.tsx`) con shell en `AdminPage.tsx`
    (pestañas + guard por rol).
  - `ContactPage.tsx` real con honeypot y `FormResena.tsx` en el detalle de producto.
  - Clientes `lib/api/admin.ts` y `lib/api/contacto.ts`; auth alineado con la API.
  - `Header` con link al Panel y `slugify` en `utils.ts`.
- **Docs:** `README.md` y `docs/PLAN.md` actualizados (Fases 3 y 4 completas).
- **Tests:** 36 pasando (nuevos: `ImpuestosTests`, `CuponTests`, `PedidoTests`,
  `ResenaTests`).

### Verificación en vivo (end-to-end)

Login, CRUD de producto, cupones, pedido completo con IVA, reseña sin compra → 409 /
con compra → 201 / duplicada → 409, moderación → publicada, contacto → bandeja,
honeypot descartado (202 sin guardar), upload PNG válido (guardado con UUID) /
archivo falso → 400, y auditoría. Todo correcto.

> Datos de prueba que quedaron en la base local: pedido `ONX-000001`, una reseña
> aprobada (producto "Buzo Infantil Rojo", ahora pública) y un mensaje de contacto.
> Se pueden borrar desde el panel.

### Decisiones tomadas

- Moderación de reseñas con enum `EstadoResena { Pendiente, Aprobada, Rechazada }`;
  solo las `Aprobada` se publican. El alta (`POST /api/resenas`) verifica la compra
  **en el servidor** y la reseña nace `Pendiente`.
- Las variantes con pedidos se **desactivan**, no se borran.
- Las transiciones de pedido se validan en el dominio (`Pedido.EsTransicionValida`);
  cancelar restaura stock.
- `PedidoAdminDto.EstadosPermitidos` trae la lista calculada en el servidor, para no
  duplicar la regla de transiciones en el front.

### Cierre de la jornada (esta sesión)

- Se guardó el resumen de la jornada en este archivo.
- Se guardaron las credenciales del entorno en un archivo **fuera del repo**
  (`D:\CREDENCIALES-ONIX.txt`), porque el checklist de seguridad prohíbe poner
  secretos dentro del repositorio.
- Se revisó la carpeta `...\extensions\copilot\assets\prompts\skills\agent-customization`
  de VS Code: **no** es una skill del proyecto, es un recurso interno de la extensión
  Copilot que viene con VS Code. No se movió (moverla rompería Copilot y VS Code la
  restaura en cada actualización). Las skills que usa este proyecto ya viven en
  `D:\ProyectoPaginaWeb\.agents\skills\`.

---

## Próximo paso: Fase 5 — Cierre

1. **Captcha Turnstile real** en registro, login y contacto (hoy: modo offline con
   honeypot). Requiere claves de Cloudflare e internet.
2. **Backups** de la base de datos PostgreSQL.
3. **Dependencias al día:** `dotnet list package --vulnerable` y `npm audit`.
4. **Guía de despliegue** (nube): variables de entorno, HTTPS, secretos fuera del
   repo, HSTS.

### Recordatorios de entorno

- API en `http://localhost:5272`, frontend en `http://localhost:5173` (CORS solo
  permite 5173; no levantar el front en otro puerto).
- `Jwt:SecretKey` y `ConnectionStrings:Onyx` viven en **user-secrets** de `Onyx.Api`.
  Sin `secretkey` la app no arranca.
- Emails de verificación se imprimen en consola cuando `Smtp:Host` está vacío (modo dev).
- Migraciones:
  `dotnet ef migrations add <Nombre> --project src/Onyx.Infrastructure --startup-project src/Onyx.Api --output-dir Persistence/Migrations`
