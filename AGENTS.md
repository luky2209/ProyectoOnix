# AGENTS.md — Reglas del proyecto ÓNIX

> Archivo de instrucciones para agentes de IA (OpenCode, GitHub Copilot, etc.).
> Léelo completo antes de tocar el código. **Estas reglas tienen prioridad sobre tus
> suposiciones y sobre el estilo por defecto de cualquier skill.**
>
> Última actualización: 2026-10-15 (Fase 4 completada).
>
> **Antes de empezar, leé `docs/SESIONES.md`**: es la bitácora de lo último que se
> hizo en cada jornada y qué queda pendiente. Lo más reciente va arriba.

---

## 0. Quién es el dueño y cómo trabajar con él

- El dueño del proyecto **no es programador**. Habla en español.
- **No le pidas que elija entre alternativas técnicas.** Elegí vos la mejor opción,
  aplicála, y explicá en 1–3 líneas qué hiciste y por qué, en lenguaje simple.
- **Preguntá solo cuando falte un dato que bloquea** (ej.: el nombre real de un
  producto, una clave de API, la contraseña de PostgreSQL). Nunca preguntes cosas
  que puedas resolver leyendo el repo.
- No le pidas que ejecute comandos salvo que sea imprescindible (crear cuentas,
  pegar credenciales). Ejecutá vos todo lo demás.
- Explicá los errores en español y simple, sin jerga innecesaria.

---

## 1. Qué es ÓNIX

Tienda de ropa online (e-commerce) **full-stack**, con catálogo público y panel de
administración. Es un proyecto de **aprendizaje y portafolio**, pero con miras a un
producto real, con **foco fuerte en seguridad**.

- **Idioma del producto:** español (toda la UI, los textos y los datos de negocio).
- **Modo de trabajo:** primero 100% local/offline, luego despliegue en la nube.

La fuente de verdad del alcance es `docs/PLAN.md`. Si hay conflicto entre este archivo
y `docs/PLAN.md` sobre *qué* construir, manda `docs/PLAN.md`. Si hay conflicto sobre
*cómo* programar, manda este archivo.

---

## 2. Stack (fijo — no cambiar sin justificarlo y avisar)

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Backend | ASP.NET Core (C#) | net10.0 |
| ORM | Entity Framework Core | 10.0.x |
| Driver DB | Npgsql + `UseSnakeCaseNamingConvention()` | — |
| API docs | `Microsoft.AspNetCore.OpenApi` | 10.0.13 |
| Base de datos | PostgreSQL | 17 |
| Frontend | React + TypeScript + Vite | React 19 / TS ~6 / Vite 8 |
| Estilos | Tailwind CSS | v4 (instalado) |
| Auth | JWT de acceso (15 min) + refresh token rotativo | — |
| Hash de contraseñas | **Argon2id** | — |
| Validación | FluentValidation (server-side) | — |
| Captcha | Cloudflare Turnstile (con modo offline/honeypot) | — |
| Mails (dev) | smtp4dev | — |
| Tests | xUnit | 2.9.2 |
| Lint frontend | oxlint | — |

**Reglas de stack:**
- No cambies de framework, ORM ni motor de base de datos.
- No agregues dependencias pesadas sin necesidad clara. Preferí lo que ya está.
- EF Core permite cambiar de motor de base de datos casi sin tocar código: no
  escribas SQL específico de un motor salvo necesidad justificada.
- `Decimal` siempre con `HasPrecision(18, 2)` para dinero.

---

## 3. Estructura del repositorio

```
ProyectoPaginaWeb/
├─ AGENTS.md                    # este archivo
├─ README.md                    # resumen + estado de fases
├─ docs/PLAN.md                 # plan maestro (alcance, seguridad, fases)
├─ backend/
│  ├─ Onyx.sln
│  ├─ src/
│  │  ├─ Onyx.Api/              # API web: controllers, auth, seguridad, Program.cs
│  │  ├─ Onyx.Domain/           # Entidades, Enums, reglas de negocio (Common/EntidadBase)
│  │  └─ Onyx.Infrastructure/   # EF Core: OnyxDbContext, Persistence/Migrations
│  └─ tests/Onyx.Tests/         # Tests xUnit (referencian Domain + Infrastructure)
└─ frontend/                    # App React (Vite): catálogo, carrito, admin
```

- **Separación por capas estricta:** Domain no referencia nada; Infrastructure
  referencia a Domain; Api referencia a ambos. No rompas esta dirección.
- `frontend/src` tiene la app React: tema claro/oscuro (Tailwind v4), layout,
  rutas y el catálogo (listado, filtros, detalle de producto). El carrito y el
  panel admin llegan en las fases siguientes.

---

## 4. Comandos de trabajo

**Backend (desde `backend/` o con rutas):**
```bash
dotnet build backend/Onyx.sln                 # compilar todo
dotnet test backend/Onyx.sln                  # correr tests
dotnet run --project backend/src/Onyx.Api     # levantar la API
# Migraciones (requiere la herramienta dotnet-ef instalada):
dotnet ef migrations add <Nombre> --project backend/src/Onyx.Infrastructure --startup-project backend/src/Onyx.Api --output-dir Persistence/Migrations
dotnet ef database update --project backend/src/Onyx.Infrastructure --startup-project backend/src/Onyx.Api
```

**Frontend (desde `frontend/`):**
```bash
npm install
npm run dev      # servidor de desarrollo Vite
npm run build     # tsc -b && vite build
npm run lint      # oxlint
```

**Antes de dar algo por terminado:** `dotnet build` **y** `dotnet test` tienen que
pasar sin errores. Si tocás el frontend, `npm run build` y `npm run lint` también.

---

## 5. Convenciones de código

### Idioma
- **Dominio y datos de negocio en español:** entidades, enums y propiedades
  (`Usuario`, `Producto`, `EstadoPedido`, `PrecioFinal`).
- **Infraestructura técnica en inglés:** namespaces, carpetas, clases de servicio
  técnicas, nombres de paquetes (`Onyx.Domain.Entities`).
- **Comentarios en español**, concisos, explicando el *por qué* cuando no es obvio.

### ASCII obligatorio en el código
- **No uses tildes, `ñ` ni caracteres no-ASCII** en identificadores, comentarios,
  slugs, nombres de tabla, ni literales que vayan a la base de datos. Ejemplos del
  código existente: `conexion`, `verificacion`, `contrasena`, `Ninos`.
- Motivo: evitar problemas de codificación en Windows/Postgres.
- En **documentación** (`.md`) sí podés usar tildes y `ñ` con normalidad.

### Entidades y EF Core
- Toda entidad hereda de `EntidadBase` (id `Guid` generado en `Guid.NewGuid()`).
- **Toda la configuración EF va en `OnyxDbContext.OnModelCreating`** con la API
  fluida (no usar atributos de mapeo salvo casos simples). Se sigue el patrón actual:
  - `ToTable("nombre_en_snake_case_plural")` en minúsculas.
  - `HasIndex(...).IsUnique()` para claves naturales (email, slug, sku, código...).
  - `HasMaxLength(...)` en todo texto; `IsRequired()` donde corresponda.
  - `HasPrecision(18, 2)` en todo `decimal` monetario.
  - Relaciones con `HasOne/WithMany/HasForeignKey` y **`OnDelete` explícito**
    (`Cascade`, `Restrict` o `SetNull` según el caso; nunca dejarlo implícito).
  - Propiedades calculadas → `[NotMapped]` + `e.Ignore(...)`.
- **Enums:** se guardan como **texto** (`HasConversion<string>()`, `HasMaxLength(50)`).
  El bloque que los mapea automáticamente ya existe en el `DbContext`: no lo dupliques.
- **Fechas:** siempre **UTC** (`DateTime.UtcNow`).
- **Concurrencia de stock:** `ProductoVariante` usa la columna de sistema `xmin` de
  PostgreSQL como token de concurrencia. No la quites; evita vender de más.
- **Datos iniciales** con `HasData` (hoy: las 4 categorías). Cuidado: `Ofertas` **no**
  es categoría, es un **filtro** (productos con `DescuentoPorcentaje > 0`).

### API (ASP.NET Core)
- Controller-based Web API (la carpeta `Controllers/` está vacía todavía: crear ahí).
- Devolvé **códigos HTTP correctos** y **DTOs**, nunca entidades de EF directamente.
- Validá con **FluentValidation** en el servidor; el front valida además, pero
  **nunca** se confía en el front.
- Errores: manejador global de excepciones; en producción **sin stack traces**.
- Documentá los endpoints con OpenAPI (`AddOpenApi`/`MapOpenApi` ya están).

### Frontend (React + TS)
- Componentes **funcionales** con hooks. TypeScript estricto, sin `any` innecesario.
- Idioma de la UI: español. Textos visibles en español, con tildes.
- React escapa por defecto: **no usar `dangerouslySetInnerHTML`** con datos de usuario.
- Tailwind CSS v4 está instalado y se usa de forma consistente para soportar **modo
  claro y oscuro** (paleta definida en `docs/PLAN.md` §3). Los colores del tema se
  exponen como utilidades (`bg-bg-primary`, `text-text-primary`, `border-border`,
  `bg-accent`, ...) desde `src/styles/globals.css`.
- Las llamadas a la API se hacen con el wrapper `src/lib/api/client.ts` (agrega la
  base URL y `credentials: include`). No usar `fetch` suelto.

### Estilo general
- Seguí los patrones que **ya existen** en el repo antes de inventar nuevos.
- Cambios chicos y verificables: el proyecto se construye por fases (ver
  `docs/PLAN.md` §8). No adelantes trabajo de fases futuras.
- Nombres de commit: **Conventional Commits en español** referenciando la fase, ej.:
  `feat(fase1): autenticacion con JWT y roles`, `fix(fase2): corregir filtro de talle`.

---

## 5.1 Arreglar de raiz, nunca parchear (regla dura)

El sistema quiere escalar. Un parche tapa el sintoma hoy y revienta el sistema
cuando crece. **Está prohibido parchear.** No se aceptan: `try/catch` que se traga
la excepción, `if` especiales para "el caso que rompe", fórmulas o validaciones
duplicadas, warnings/tests silenciados, timeouts subidos para tapar carreras, ni
"limpiar después" un estado inconsistente.

Antes de dar algo por arreglado, escribí: (1) la **causa raíz** (qué del diseño lo
provoca), (2) el **arreglo de raíz** (qué cambia para que no vuelva), (3) la
**prueba** (test rojo→verde o reproducción en vivo) y (4) el **blast radius** (qué
otras partes comparten la causa). Si no podés nombrar la causa raíz, todavía no
entendiste el bug: construí primero un caso que lo reproduzca. Si el arreglo de raíz
es grande, hacelo igual. Detalle en la skill `diagnosing-bugs`.

---

## 6. Seguridad — reglas duras (no negociables)

El dueño pidió explícitamente que el sistema sea "súper seguro". Esto **no** es
opcional y hay que verificarlo en cada entrega. Checklist (desde `docs/PLAN.md` §7):

- [ ] Contraseñas con **Argon2id** (nunca texto plano, nunca MD5/SHA1).
- [ ] **JWT** de acceso corto (15 min) + **refresh token rotativo** en cookie
      **httpOnly + Secure + SameSite**.
- [ ] **Validación doble** (cliente y servidor) con FluentValidation en todo endpoint.
- [ ] **EF Core parametrizado** → cero concatenación de SQL. Nunca `FromSqlRaw` con
      interpolación de datos de usuario.
- [ ] **XSS**: escape de React + sanitización; nada de `dangerouslySetInnerHTML`.
- [ ] **CSRF**: `SameSite` + token donde aplique.
- [ ] Cabeceras de seguridad: **CSP**, `X-Content-Type-Options`, `X-Frame-Options`,
      `Referrer-Policy`, **HSTS** en producción.
- [ ] **Rate limiting** y **bloqueo temporal** tras N intentos fallidos de login
      (los campos `IntentosFallidos`/`BloqueadoHasta` ya existen en `Usuario`).
- [ ] **Captcha** (Turnstile) en registro, login y contacto; modo offline con honeypot.
- [ ] **Verificación de email** al registrarse (tokens con expiración).
- [ ] **Autorización siempre en el servidor**: cada endpoint declara su rol
      (`Cliente` / `Empleado` / `Administrador`) y verifica permisos del lado servidor.
- [ ] Subida de imágenes validada: **tipo real** (no confiar en la extensión), tamaño
      máximo, y guardar con **nombre UUID**.
- [ ] **Auditoría** de acciones sensibles en `RegistroAuditoria`.
- [ ] **Secretos fuera del repo**: user-secrets en dev, variables de entorno en prod.
      **Nunca** commitear contraseñas, cadenas de conexión ni claves JWT.
- [ ] **HTTPS** obligatorio en producción; sin exponer stack traces.
- [ ] Dependencias al día: `dotnet list package --vulnerable`, `npm audit`.

Si una tarea entra en conflicto con estos puntos, **parar y avisar** antes de seguir.

---

## 7. Roles del sistema

| Rol | Puede |
|-----|-------|
| **Cliente** | Navegar, comprar, ver sus pedidos, dejar reseñas (solo si compró) |
| **Empleado** | Gestionar pedidos (ver y actualizar estados) |
| **Administrador** | Todo: productos, stock, precios, descuentos, cupones, usuarios, reseñas, contacto, auditoría |

Estados de pedido: `Pendiente` → `Pagado` → `Completado` → `Cancelado`.

---

## 8. Glosario del dominio (usar siempre estos términos)

- **Producto**: una prenda del catálogo. Tiene categoría, género, precio y un
  descuento en porcentaje opcional. Nunca lleva stock directamente.
- **Variante** (`ProductoVariante`): combinación concreta de talle + color, con su
  propio **SKU**, precio (opcional) y **stock**. El stock vive acá, no en el producto.
- **Categoría**: Hombre, Mujer, Unisex, Niños. **`Ofertas` es un filtro, no una
  categoría.**
- **Cupón**: código de descuento, por porcentaje o por monto fijo.
- **Descuento de producto**: porcentaje que el admin define por producto.
- **Pedido**: compra de un cliente; tiene items, subtotal, descuento y total.
- **Pago**: simulado; método (tarjeta, transferencia, efectivo, MercadoPago) + estado.
- **Reseña**: solo la puede dejar un cliente verificado (que compró) y pasa por
  moderación del admin.
- **Auditoría**: bitácora de acciones sensibles (antes/después de los datos).

Si el dueño usa una palabra distinta, alineá el vocabulario y actualizá este glosario.

---

## 9. Estado y hoja de ruta

Fases (detalle en `docs/PLAN.md` §8):

1. **Base y seguridad** — repositorio, DB + migraciones, entidades, auth con roles,
   captcha, verificación de email. *(Completada salvo captcha: auth con Argon2id,
   JWT + refresh rotativo, verificación de email y bloqueo por intentos.)*
2. **Catálogo** — productos, variantes, imágenes, búsqueda y filtros. *(Completada:
   API de catálogo con búsqueda/filtros/orden, detalle, imágenes locales y UI.)*
3. **Carrito y compra** — carrito, cupones, descuentos, checkout simulado, pedidos.
   *(Completada: carrito client-side + recálculo en servidor, cupones, checkout
   simulado con IVA detallado, pedidos con stock transaccional.)*
4. **Administración** — panel admin completo, reseñas, contacto, auditoría.
   *(Completada: panel admin, reseñas moderadas, contacto con honeypot, auditoría
   y subida validada de imágenes.)*
5. **Cierre** — hardening de seguridad, tests y guía de despliegue. *(Pendiente:
   captcha Turnstile real, backups de la base, `dotnet list package --vulnerable` /
   `npm audit` y guía de despliegue.)*

Mantené actualizado el checklist "Estado" del `README.md` al cerrar cada hito.

---

## 10. Definición de "terminado"

Una tarea está terminada cuando:
1. Compila (`dotnet build`) y los tests pasan (`dotnet test`).
2. Si tocó frontend: `npm run build` y `npm run lint` pasan.
3. No introduce violaciones al checklist de seguridad de la §6.
4. Sigue las convenciones de la §5 (idioma, ASCII, EF, etc.).
5. El comportamiento funciona en un caso real (no solo "compila"), idealmente probado
   con la skill `webapp-testing` / tests.
6. Se actualizó la documentación afectada (`README.md` / `docs/PLAN.md`).

---

## 11. Entorno local

| Herramienta | Versión / ubicación |
|-------------|---------------------|
| .NET SDK | 10.0.402 |
| Node.js | v24.16.0 (npm 11.13.0) |
| PostgreSQL | 17.11 — `C:\Program Files\PostgreSQL\17`, puerto 5432 |
| Base de datos | `onyx_db` (crear con la contraseña que definió el dueño) |
| `psql` | en el PATH del usuario |
| Visual Studio 2022 | instalado |
| VS Code | `D:\VISUALL\Microsoft VS Code` |

- **Cadena de conexión:** clave `ConnectionStrings:Onyx` en **user-secrets** del
  proyecto `Onyx.Api` (no en `appsettings.json`, nunca en el repo).
- **Captcha offline:** en local usar el modo propio (honeypot); activar Turnstile
  real solo con internet y claves configuradas.
- **smtp4dev** es opcional; si no está, el link de verificación igual se imprime en
  consola.

---

## 12. Skills de IA disponibles

Este repo tiene skills instaladas en `.agents/skills/` (para OpenCode y Copilot).
Usalas cuando correspondan: `tdd`, `code-review`, `diagnosing-bugs`, `domain-modeling`,
`codebase-design`, `security-and-hardening`, `security-threat-model`, `aspnet-core`,
`dotnet-webapi`, `csharp-expert`, `csharp-refactoring`, `ef-core`,
`optimizing-ef-core-queries`, `supabase-postgres-best-practices`, `frontend-design`,
`vercel-react-best-practices`, `web-design-guidelines`, `webapp-testing`,
`api-and-interface-design`, `ci-cd-and-automation`, `shipping-and-launch`,
`observability-and-instrumentation`, `performance-optimization`, entre otras.

Si te falta una capacidad puntual, usá la skill `find-skills` para buscarla e instalarla.
