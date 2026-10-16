# Rediseño del frontend ÓNIX — qué cambió y cómo aplicarlo

Trabajo hecho sobre una copia local de `frontend/` (commit `22c84ac4`). El repositorio
no se modificó y no hay commits.

## Cómo aplicarlo

Opción A, el parche (desde la raíz del repo):

```bash
git checkout -b rediseno-frontend
git apply --binary rediseno-frontend.patch
cd frontend && npm install && npm run dev
```

Opción B: reemplazar la carpeta `frontend/` por la del zip (no incluye `node_modules`)
y correr `npm install`.

La maqueta queda en `http://localhost:5173/mockup` (solo en `npm run dev`; el build de
producción no la incluye).

## Dependencias nuevas

| Paquete | Uso |
|---|---|
| `lucide-react` | Íconos (se incluyen solo los usados) |
| `framer-motion` | Paneles, contador del carrito, estratos; cargado con `LazyMotion` |
| `clsx` + `tailwind-merge` | `cn()` en `lib/utils.ts` |
| `@fontsource-variable/archivo` | Tipografía autoalojada (sin Google Fonts) |

`npm audit`: 0 vulnerabilidades.

## Verificación

| Prueba | Resultado |
|---|---|
| `npm run build` | OK |
| `npm run lint` | 0 errores, 12 advertencias (antes 15; las que quedan son del panel admin y `useTheme`, sin tocar) |
| Controles de formulario con etiqueta asociada | 54 de 54 (antes 1 de 57 con `htmlFor`/`id`) |
| Desborde horizontal a 360 px | Ninguno en inicio, catálogo, producto, contacto, ingresar, 404 y maqueta |
| Menú móvil | Abre, enfoca el primer control, cierra con Esc y al navegar |
| Errores de consola | Ninguno (probado contra una API simulada con los datos del seeder) |

## Cambios por área

- **Header**: navegación de escritorio con estado activo, menú de cuenta, botón de tema
  con ícono. Debajo de 768 px: marca, carrito y menú hamburguesa a pantalla completa.
  Enlace "Saltar al contenido".
- **Carrito**: panel lateral (mini carrito) que se abre desde el header y al agregar un
  producto; página de carrito rehecha para 360 px.
- **Inicio**: titular ancho, bloque de estratos, índice de categorías, destacados y ofertas.
- **Catálogo**: filtros en barra lateral (escritorio) o en hoja inferior (móvil),
  paginación compacta en móvil, estados de carga y vacío.
- **Ficha de producto**: selector de cantidad con botones, barra de compra fija en
  móvil, talles sin stock tachados, reseñas con fechas `<time>`.
- **Checkout**: campos con `autocomplete`, medios de pago como opciones con ícono,
  resumen fijo con los ítems. El cupón se recalcula al tocar "Aplicar" (antes pedía a la
  API en cada tecla) y el pedido usa el cupón aplicado, el mismo que muestra el resumen.
- **Accesibilidad**: componente `Campo` (label + control con `useId`), `aria-pressed` en
  talles/colores/categorías, `role="alert"` en errores, foco visible en lapislázuli,
  objetivos táctiles de 44 px, input de subida de imágenes del admin alcanzable con
  teclado (antes estaba con `display:none`).
- **SEO**: `lang="es"`, título "ÓNIX | Tienda Oficial", descripción, Open Graph con
  `og-image.png` (1200×630), `theme-color`, `robots.txt`, título por página.
- **Rutas nuevas**: `/verificar-email` (el enlace del email de verificación ya no cae en
  una página vacía) y página 404.
- **Rendimiento**: el panel admin se carga solo al entrar a `/admin` (42 KB aparte).
- Borrado el código de plantilla de Vite sin uso (`src/App.tsx`, `App.css`, `assets/`,
  `public/icons.svg`).

## Pendientes antes de publicar

1. Reemplazar `https://onix.example` en `index.html` y `robots.txt` por el dominio real.
2. Si se aplica la CSP propuesta en la auditoría, sumar a `script-src` el hash del script
   que evita el destello de tema: `'sha256-ph1j/d2hcROyn/giqhO13XPehcUqLlY1zseCAk5S+OM='`
   (cambia si se edita ese script).
3. Peso: el JS principal pasó de 99,6 KB a 144 KB comprimido (+44 KB), casi todo por
   `framer-motion`. Si importa más la velocidad que las animaciones, se puede reemplazar
   por transiciones CSS sin cambiar el diseño.
4. Los nombres de productos vienen sin tildes desde la base ("Remera Basica Negra") por la
   regla ASCII de `AGENTS.md`; el frontend solo corrige "Ninos" → "Niños".
