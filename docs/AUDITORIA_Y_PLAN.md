# Auditoría completa y plan de acción — ÓNIX

> Generado el 2026-11-10. Fuente de verdad complementaria de `docs/PLAN.md` y `AGENTS.md`.
> Estado de línea base verificado: `dotnet build` ✅, `dotnet test` 55/55 ✅, `npm run build` ✅, `npm run lint` 0 errores (warnings).

---

## FASE 1 — Inventario del sistema

### Tech stack y arquitectura
- **Backend**: ASP.NET Core 10 (C#), controller-based Web API, EF Core 10 + Npgsql, snake_case naming, 4 migraciones. Proyectos: `Onyx.Domain` (entidades/enums, sin deps), `Onyx.Infrastructure` (DbContext + migraciones), `Onyx.Api` (controllers, servicios, auth, seguridad).
- **DB**: PostgreSQL 17, una sola base `onyx_db`, monolito sin multi-tenancy.
- **Frontend**: React 19 + TS ~6 + Vite 8, Tailwind v4, React Router 7, Three.js (escena decorativa), Framer Motion.
- **Auth**: JWT acceso 15 min + refresh rotativo en cookie httpOnly/Secure/SameSite, Argon2id, bloqueo por intentos, verificación de email, rate limiting por IP/usuario.
- **Seguridad**: middleware de cabeceras (CSP, HSTS, X-Frame-Options…), CORS con credenciales, forwarded headers, Turnstile (modo offline/honeypot), validación FluentValidation global, excepciones globales, auditoría.
- **Tests**: xUnit, 55 tests (dominio + infra + seguridad + config). CI en `.github/workflows/ci.yml`.

### Features implementadas (operativas)
- Catálogo público con búsqueda/filtros/orden/paginación, detalle de producto, variantes (talle+color+stock), imágenes locales, reseñas moderadas.
- Carrito client-side + recálculo en servidor, cupones (%, monto fijo), checkout simulado con IVA detallado, pedidos con stock transaccional (concurrencia via `xmin`).
- Auth completa: registro/login/refresh/logout/verificación email/bloqueo.
- Panel admin: productos/variantes/imágenes, cupones, pedidos (estados), usuarios, reseñas, mensajes de contacto, auditoría.
- Contacto con honeypot, páginas legales, cookie banner.
- Subida de imágenes validada (tipo real, tamaño, nombre UUID) en `wwwroot/images/productos`.
- Despliegue: Docker single-service + Render blueprint + Neon (Postgres).

### Flujo de datos
Cliente → `src/lib/api/client.ts` (base URL + credentials) → controllers `/api/*` → servicios → EF Core → PostgreSQL. Auth por JWT Bearer + cookie refresh. Errores centralizados en `ApiExceptionHandler`. Auditoría en `RegistroAuditoria`.

---

## FASE 2 — Auditoría profunda

### Verificación de build/lint/tests (línea base)
- `dotnet build`: ✅ 0 warnings/errores.
- `dotnet test`: ✅ 55/55 pasan.
- `npm run build`: ✅ (warning de chunk >500 kB: `EscenaPiedra` 919 kB por Three.js).
- `npm run lint` (oxlint): ✅ 0 errores, warnings (setState en effect, exhaustive-deps, fast-refresh en `useTheme.tsx`).

### Dead code / higiene de repo
1. `postgresql-17.11-2-windows-x64.exe` (375 MB) versionado en la raíz — binario del instalador de Postgres. No debería estar en el repo. Mover fuera / añadir a `.gitignore` y purgar del historial antes de publicar.
2. `.agents/skills/` (cientos de archivos) versionado — skills de IA del entorno local. No son parte del producto; deberían ignorarse.
3. `frontend/dist/` versionado — artefactos de build. Debería ignorarse.
4. `frontend/captura/` — script auxiliar de capturas; probablemente dev-only.
5. `MockupPreview.tsx` — ruta `/mockup` solo en DEV (correcto).
6. Lint warnings de React (setState sincrónico en effects, deps faltantes) — deuda de calidad.

### Bugs / fallos estructurales detectados
- **ForwardedHeaders:TrustProxy=false por defecto** + rate limiting por `RemoteIpAddress`: detrás de Render, sin trust proxy, todas las peticiones parecen venir del mismo IP → rate limiting global inefectivo / bloqueos compartidos. El blueprint de Render debería activar `ForwardedHeaders__TrustProxy=true`.
- **Migraciones aplicadas en startup solo si flag** — correcto, pero asegurar que el deploy de Render corre migraciones.
- **Seed demo con contraseñas débiles solo en Development** — OK, pero `Seed:CreateDemoUsers` debe ser false en prod.
- **Concurrencia de stock** con `xmin` — bien; verificar que el checkout use transacción y maneje `DbUpdateConcurrencyException`.
- **N+1 potencial** en catálogo/admin — revisar queries con `AsNoTracking` y proyecciones a DTO.
- **Bundle grande** (Three.js 919 kB) — code-splitting/lazy load.

### Seguridad — puntos a verificar
- Turnstile real no activado (modo offline/honeypot) — pendiente de Fase 5.
- `npm audit` / `dotnet list package --vulnerable` no ejecutados en CI.
- `AllowedHosts: "*"` — en prod conviene restringir al host real.
- `appsettings` no contiene secretos ✅.
- No se detectó `dangerouslySetInnerHTML` ✅.
- SQL parametrizado via EF ✅.

---

## FASE 3 — Plan de limpieza y remediación

1. **Higiene de repo:** `.gitignore` para binario, `.agents/`, `frontend/dist/`, `*.user`; `git rm --cached`; purgar binario del historial; `dotnet list package --vulnerable` y `npm audit`.
2. **Lint warnings → 0:** refactorizar efectos; completar deps; extraer constantes de `useTheme.tsx`.
3. **Performance frontend:** lazy-load de `EscenaPiedra`/Three.js; `AsNoTracking` y proyecciones.
4. **Configuración de producción:** `ForwardedHeaders__TrustProxy=true` en Render; `AllowedHosts`; CSP prod; migraciones/seed en blueprint.
5. **Tests de regresión:** integración para auth/checkout/stock; concurrencia de stock.

Cada cambio se valida con `dotnet build`, `dotnet test`, `npm run build`, `npm run lint`.

---

## FASE 4 — Commercial readiness (roadmap priorizado)

### 1. Core product gaps
- Onboarding guiado, recuperación de contraseña end-to-end en UI, perfil editable, direcciones de envío, notificaciones por email transaccionales.

### 2. Monetización y billing
- Pasarela real (Stripe/MercadoPago) con webhooks/idempotencia/reconciliación; planes/suscripciones si SaaS; facturación PDF; límites por plan; cupones con expiración/uso único.

### 3. Seguridad, auth y multi-tenancy
- Multi-tenancy (`Tenant`/`Workspace`, aislamiento por `TenantId`, filtro global en DbContext, RBAC por tenant); 2FA/MFA; sesiones activas; revocación remota; Turnstile real; auditoría ampliada; backups automatizados.

### 4. Reliability & observability
- Logging estructurado (Serilog) + correlación; health check profundo; Sentry; métricas; graceful degradation; manejo de `DbUpdateConcurrencyException`.

### 5. DevOps & QA
- CI: lint frontend, type-check, `npm audit`, `dotnet list package --vulnerable`, build Docker, tests E2E (Playwright); entornos staging/prod con variables validadas al arranque; migraciones controladas; docs actualizadas.

---

## Resumen ejecutivo
El proyecto está maduro y funcional (compila, 55 tests pasan, seguridad base sólida). Los bloqueos para comercialización no son bugs críticos sino: higiene del repo (binario 375 MB + skills + dist versionados), deuda de lint/performance (warnings, chunk de Three.js), falta de pasarela de pago real, multi-tenancy (si SaaS), observabilidad y CI más estricto. Recomiendo empezar por la Fase 3 (higiene + lint + perf), luego pagos y observabilidad.
