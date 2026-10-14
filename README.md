# ÓNIX — Tienda de ropa online

Proyecto full-stack de e-commerce (tienda de ropa) con panel de administración, pensado como
proyecto de aprendizaje y portafolio, con foco fuerte en **seguridad**.

## Stack

| Capa | Tecnología |
|------|------------|
| Backend | ASP.NET Core 9 (C#) + Entity Framework Core + Npgsql |
| Frontend | React + TypeScript + Vite |
| Base de datos | PostgreSQL 17 |
| Estilos | CSS/Tailwind, modo oscuro y claro |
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
│  └─ PLAN.md
├─ .gitignore
└─ README.md
```

## Estado

- [x] Estructura del repositorio y solución backend
- [x] Frontend base con Vite + React + TypeScript
- [x] Modelo de dominio completo y base de datos PostgreSQL con migraciones (Fase 1)
- [ ] Autenticación y roles (Fase 1)
- [ ] Catálogo, variantes e imágenes (Fase 2)
- [ ] Carrito, cupones y checkout simulado (Fase 3)
- [ ] Panel de administración, reseñas y contacto (Fase 4)
- [ ] Hardening de seguridad, tests y guía de despliegue (Fase 5)

Ver el detalle completo en [`docs/PLAN.md`](docs/PLAN.md).
