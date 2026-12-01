# ÓNIX — Tienda de ropa online

Proyecto full-stack de e-commerce (tienda de ropa) con panel de administración, pensado como
proyecto de aprendizaje y portafolio, con foco fuerte en **seguridad**.

> **Marca:** el sitio usa la marca **ONIX**. El código usa `Onyx` como namespace de .NET y
> nombre de solución; es la única diferencia intencional entre marca y código.

## Stack

| Capa | Tecnología |
|------|------------|
| Backend | ASP.NET Core 10 (C#) + Entity Framework Core + Npgsql |
| Frontend | React + TypeScript + Vite |
| Base de datos | PostgreSQL 17 |
| Estilos | Tailwind CSS v4, modo oscuro y claro |
| Pagos | Simulados (tarjeta, transferencia, efectivo, MercadoPago) |
| Captcha | Cloudflare Turnstile (con modo offline) |
| Mails (dev) | smtp4dev |

## Estructura

```
ProyectoPaginaWeb/
├─ backend/
│  ├─ Onyx.sln
│  ├─ src/Onyx.Api/            # API web (controllers, auth, seguridad)
│  ├─ src/Onyx.Domain/         # Entidades y reglas de negocio
│  ├─ src/Onyx.Infrastructure/ # EF Core, repositorios, servicios externos
│  └─ tests/Onyx.Tests/        # Tests unitarios (xUnit)
├─ frontend/                   # App React (catálogo, carrito, admin)
├─ docs/                       # Documentación y plan del proyecto
│  ├─ PLAN.md
│  └─ SESIONES.md              # Bitácora de cada jornada (lo más reciente arriba)
├─ .gitignore
└─ README.md
```

## Estado

- [x] Estructura del repositorio y solución backend
- [x] Frontend base con Vite + React + TypeScript
- [x] Modelo de dominio completo y base de datos PostgreSQL con migraciones (Fase 1)
- [x] Autenticación y roles: Argon2id, JWT + refresh rotativo con detección de reuso, verificación de email operativa (Fase 1)
- [x] Catálogo: productos, variantes, imágenes, búsqueda y filtros (Fase 2)
- [x] Carrito, cupones y checkout simulado con IVA detallado (Fase 3)
- [x] Panel de administración (productos, cupones, pedidos, usuarios), reseñas moderadas, contacto y auditoría (Fase 4)
- [x] Hardening de seguridad, tests y guía de despliegue (Fase 5)
  - [x] Captcha Turnstile real en registro, login y contacto (modo degradado sin claves)
  - [x] Backups de PostgreSQL (script + doc de restauración + Task Scheduler)
  - [x] Dependencias vulnerables: `dotnet list package --vulnerable` (0) y `npm audit` (0)
  - [x] Guía de despliegue (`docs/DESPLIEGUE.md`)
  - [x] Puntitos de notificación en panel admin (pedidos/mensajes/reseñas)

## Legal y cumplimiento

- Paginas legales publicas: terminos y condiciones, privacidad, cookies, terminos de compra, boton de arrepentimiento, atencion y reclamos.
- Banner de cookies y `robots.txt` con bloqueo de indexacion en staging (`VITE_NOINDEX=true`).
- Aceptacion de terminos en registro y checkout.

## Demo online

La demo pública se despliega en **Render** (un solo servicio Docker que sirve React + API + imágenes) con **Neon** como PostgreSQL. El repo incluye `render.yaml`, así que en Render se crea con **New + → Blueprint** y solo hay que pegar la URI de Neon y la clave del admin. Guía paso a paso en [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md) §7.

- **URL:** se agrega acá cuando el servicio esté creado.
- **Admin:** `admin@onyx.local` + la clave definida en `Seed__AdminPassword` al desplegar.
- **Nota:** el plan gratis de Render duerme el servicio por inactividad; el primer acceso puede tardar 30–60 s.

## Cómo levantarlo en local

**La forma más fácil (Windows):** hacer doble clic en `iniciar-dev.bat` (en la raíz del repo). Levanta la API y el frontend, espera a que responda `/health` y abre `http://localhost:5173`. Para cerrar, cerrar las dos ventanas de consola.

Si preferís hacerlo a mano:

1. **Base de datos:** tener PostgreSQL 17 corriendo (base `onyx_db`). La cadena de conexión
   vive en user-secrets del proyecto `Onyx.Api` (clave `ConnectionStrings:Onyx`).
   También hay que definir el secreto de firma de JWT (clave `Jwt:SecretKey`, mínimo 32
   caracteres). La API **no arranca** sin él:
   ```powershell
   dotnet user-secrets set "Jwt:SecretKey" "<una-clave-larga-y-secreta>" --project backend/src/Onyx.Api
   ```
2. **API:**
   ```powershell
   cd backend
   dotnet run --project src/Onyx.Api --launch-profile http
   ```
   Queda en `http://localhost:5272`. En desarrollo aplica migraciones y carga datos de ejemplo
   (productos, variantes, imágenes y cupones) automáticamente la primera vez.
3. **Frontend:**
   ```powershell
   cd frontend
   npm run dev
   ```
   Abrir `http://localhost:5173`.

### Usuarios de ejemplo (solo desarrollo)

| Email | Contraseña | Rol |
|-------|------------|-----|
| `admin@onyx.local` | `Admin123!` | Administrador |
| `empleado@onyx.local` | `Empleado123!` | Empleado |
| `cliente@onyx.local` | `Cliente123!` | Cliente |

Ver el detalle completo en [`docs/PLAN.md`](docs/PLAN.md). El avance día a día se
registra en [`docs/SESIONES.md`](docs/SESIONES.md).

## Licencia

MIT. Ver [`LICENSE`](LICENSE).
