# ÓNIX — Plan del proyecto

Documento maestro. Reúne todas las decisiones tomadas con el cliente para la tienda de ropa **ÓNIX**.

---

## 1. Objetivo y alcance

- **Tipo:** proyecto de aprendizaje / portafolio con miras a un producto real.
- **Rubro:** venta de **ropa** (indumentaria).
- **Alcance funcional:** catálogo público completo + panel de administración.
- **Idioma:** español.
- **Modo de trabajo:** primero local (offline), luego despliegue en la nube.

---

## 2. Stack tecnológico

| Capa | Tecnología | Motivo |
|------|------------|--------|
| Backend | ASP.NET Core 10 (C#) + EF Core 10 | Lenguaje fuerte del desarrollador |
| Base de datos | PostgreSQL 17 | Gratis, robusta, ideal para la nube |
| Frontend | React + TypeScript + Vite | Estándar de la industria |
| Estilos | Tailwind CSS | Rápido y consistente; ideal para dark/light |
| Autenticación | JWT + refresh token | Estándar para APIs |
| Hash de contraseñas | Argon2id | Estado del arte |
| Validación | FluentValidation | Validación server-side declarativa |
| Pagos | Simulados | Sin cuenta de comercio por ahora |
| Captcha | Cloudflare Turnstile | Gratis, casi invisible, con claves de prueba |
| Mails (dev) | smtp4dev | Bandeja local, 100% offline |
| Tests | xUnit | Tests del dominio y reglas |

### Base de datos: decisión

- **Desarrollo:** PostgreSQL 17 local (instalado en `C:\Program Files\PostgreSQL\17`, puerto 5432).
- **Producción:** PostgreSQL gestionado (Railway / Render / Neon) — se cambia solo la cadena de conexión.
- Se descartó SQL Server para este proyecto por costo de hosting; EF Core permite cambiar de motor casi sin tocar código.

---

## 3. Diseño visual

- Paleta: **negro / grafito** de base, **rojo** y **azul** como acentos, **blanco** para texto.
- **Modo oscuro y modo claro**, con botón de cambio y preferencia recordada.
- Diseño responsive (desktop, notebook y móvil).

---

## 4. Roles del sistema

| Rol | Puede |
|-----|-------|
| **Cliente** | Navegar, comprar, ver sus pedidos, dejar reseñas (solo si compró) |
| **Empleado** | Gestionar pedidos (ver y actualizar estados) |
| **Administrador** | Todo: productos, stock, precios, descuentos, cupones, usuarios, reseñas, contacto, auditoría |

---

## 5. Funcionalidades

### Público / cliente
- Home con productos destacados.
- Catálogo con **búsqueda** y **filtros**: categoría (Hombre, Mujer, Unisex, Niños, Ofertas), talle, color, precio (menor→mayor / mayor→menor).
- Detalle de producto: galería de fotos, variantes (talle/color), reseñas.
- Carrito de compras.
- Aplicación de **cupón** de descuento.
- Checkout **simulado** con 4 medios de pago (tarjeta, transferencia, efectivo, MercadoPago).
- Registro con **verificación por email** y **captcha**; login.
- "Mis pedidos" (historial).
- Reseñas: solo **compradores verificados**, con **moderación** del admin.
- Página de **contacto** (formulario que guarda mensajes + datos de la tienda).
- Modo oscuro / claro.

### Administrador
- CRUD de productos con **variantes** (talle/color), **stock** y **precios**.
- Subida de **fotos** por producto.
- **% de descuento por producto** (a criterio del admin).
- **Cupones**: por **porcentaje** y por **monto fijo**.
- Gestión de **pedidos** (estados).
- Gestión de **usuarios** y roles (crear empleados).
- Moderación de **reseñas**.
- Bandeja de **mensajes de contacto**.
- Pantalla de **auditoría** (bitácora de acciones sensibles).
- **Empleado:** solo gestión de pedidos.

### Estados del pedido
`Pendiente` → `Pagado` → `Completado` → `Cancelado`

---

## 6. Modelo de datos (borrador)

- **Usuario** (Id, Email, PasswordHash, Rol, Nombre, Activo, EmailVerificado, IntentosFallidos, BloqueadoHasta, Fechas)
- **Rol / Permiso** (roles fijos + tabla de permisos extensible)
- **Categoria** (Id, Nombre, Slug)
- **Producto** (Id, Nombre, Descripcion, CategoriaId, Genero, Precio, DescuentoPorcentaje, Activo)
- **ProductoVariante** (Id, ProductoId, Talle, Color, SKU, Precio, Stock)
- **ImagenProducto** (Id, ProductoId, Url, Orden, Principal)
- **Pedido** (Id, UsuarioId, Estado, Subtotal, Descuento, Total, Fecha, DireccionEntrega)
- **PedidoItem** (Id, PedidoId, VarianteId, Cantidad, PrecioUnitario)
- **Pago** (Id, PedidoId, Metodo, Estado, Monto, Fecha, Referencia)
- **Cupon** (Id, Codigo, Tipo [Porcentaje/MontoFijo], Valor, Activo)
- **Reseña** (Id, ProductoId, UsuarioId, Puntaje, Comentario, Aprobada, Fecha)
- **MensajeContacto** (Id, Nombre, Email, Asunto, Mensaje, Leido, Fecha)
- **Direccion** (Id, UsuarioId, Calle, Ciudad, CP, Provincia)
- **Auditoria/Bitacora** (Id, UsuarioId, Accion, Entidad, DatosAntes, DatosDespues, IP, Fecha)

---

## 7. Seguridad (checklist)

- [x] Contraseñas con **Argon2id** (nunca texto plano).
- [x] **JWT** de acceso corto (15 min) + **refresh token** rotativo en cookie httpOnly/SameSite, con **detección de reuso**.
- [x] Validación **doble**: cliente y servidor (FluentValidation) en todos los endpoints. *(Filtro global en el pipeline; hay que crear el validador por DTO.)*
- [x] **EF Core** parametrizado → sin inyección SQL.
- [x] Protección **XSS** (escape por defecto de React; sin `dangerouslySetInnerHTML`) y **CSRF** (refresh en cookie `SameSite=Strict` + httpOnly).
- [x] **Content-Security-Policy** y cabeceras de seguridad (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- [x] **Rate limiting** (global + específico de auth) y **bloqueo temporal** tras N intentos fallidos de login.
- [x] **Captcha** (Turnstile) en registro, login y contacto. *(Modo offline con honeypot como fallback; claves configuradas en user-secrets / .env.)*
- [x] **Verificación de email** al registrarse. *(Envío real por SMTP o link en consola; token con expiración.)*
- [x] Permisos verificados **siempre en el servidor** (nunca confiar en el front). *(Cada controller declara `[Authorize(Roles = ...)]`.)*
- [x] Subida de imágenes validada (tipo real por magic bytes, tamaño máximo y nombre UUID).
- [x] **Auditoría** de acciones sensibles (registro, login, refresh, verificación, reuso de token y acciones de administración: productos, cupones, pedidos, usuarios, reseñas, mensajes).
- [x] Secretos en variables de entorno / user-secrets (nunca en el repo). *(La app no arranca sin `Jwt:SecretKey` de 32+ caracteres.)*
- [x] HTTPS/HSTS en producción; sin stack traces expuestos.
- [x] Backups de la base de datos (script `scripts/backup-db.ps1` + `docs/RESTAURACION_DB.md`).
- [x] Dependencias al día (`dotnet list package --vulnerable` = 0, `npm audit` = 0).

---

## 8. Fases de implementación

1. **Base y seguridad:** repositorio, base de datos + migraciones, entidades, autenticación con roles, captcha, verificación de email. *(Completada.)*
2. **Catálogo:** productos, variantes, imágenes, búsqueda y filtros. *(Completada.)*
3. **Carrito y compra:** carrito, cupones, descuentos, checkout simulado, pedidos. *(Completada.)*
4. **Administración:** panel admin completo, reseñas, contacto, auditoría. *(Completada.)*
5. **Cierre:** hardening de seguridad, tests, documentación y guía de despliegue. *(Completada: Captcha Turnstile real con fallback honeypot, backups de PostgreSQL, dependencias sin vulnerabilidades, guía de despliegue y puntitos de notificación en el panel admin.)*

---

## 9. Entorno local

| Herramienta | Versión / ubicación |
|-------------|---------------------|
| .NET SDK | 10.0.402 |
| Node.js | v24.16.0 (npm 11.13.0) |
| PostgreSQL | 17.11 — `C:\Program Files\PostgreSQL\17`, puerto 5432 |
| Accesos directos | `pgAdmin 4 (PostgreSQL)` y `SQL Shell (psql)` en el Escritorio |
| `psql` en PATH | Sí (agregado al PATH del usuario) |
| Visual Studio 2022 | Instalado |
| VS Code | `D:\VISUALL\Microsoft VS Code` |

---

## 10. Decisiones pendientes / notas

- **Contraseña de PostgreSQL:** se necesita para crear la base `onyx_db` (la define el usuario al instalar).
- **Captcha offline:** en local usa un modo propio (honeypot) y se activa Turnstile real cuando hay internet.
- **smtp4dev:** instalar con `dotnet tool install -g Rnwood.Smtp4dev` (opcional; la app igual imprime el link de verificación en consola).
- **Despliegue:** a definir en la Fase 5 (candidatos: Render/Railway para API + base; Vercel/Netlify para el front).
