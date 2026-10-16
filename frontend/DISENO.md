# ÓNIX — Propuesta de rediseño del frontend

Concepto: **piedra pulida**. El ónix es una calcedonia negra con vetas paralelas. La
identidad toma tres cosas de ese material: un negro azulado (no negro puro), las vetas
horizontales como motivo gráfico, y dos acentos minerales —granate y lapislázuli— que
traducen el rojo y el azul que el dueño eligió en `docs/PLAN.md` a una versión más
sobria. Lo memorable es una sola pieza: el bloque de **estratos** del inicio. Todo lo
demás queda callado.

## 1. Paleta

| Token | Oscuro (por defecto) | Claro | Uso |
|---|---|---|---|
| `onix` / `bg-primary` | `#15161A` | `#EDEEF0` | Fondo de página |
| `pizarra` / `bg-surface` | `#1E2025` | `#FFFFFF` | Tarjetas, paneles, campos |
| `veta` / `border` | `#30333B` | `#D3D6DC` | Bordes, divisores, vetas |
| `hueso` / `text-primary` | `#ECEAE4` | `#15161A` | Texto principal |
| `niebla` / `text-secondary` | `#A0A3AC` | `#545862` | Texto secundario |
| `granate` / `accent` | `#C42A3C` | `#A51F30` | Acción principal, descuentos |
| `lapislazuli` / `info` | `#7D97F2` | `#2C4AA0` | Enlaces, foco de teclado, estados informativos |

Contraste (WCAG AA): texto principal y secundario superan 4.5:1 en ambos temas; el botón
granate lleva texto blanco (≥ 5:1). El foco de teclado usa lapislázuli, distinto del
granate, para que nunca se confunda con un error.

## 2. Tipografía

Una sola familia, **Archivo** (variable, autoalojada con `@fontsource-variable/archivo`,
sin pedir nada a Google: mejor privacidad y una CSP más simple). La personalidad sale del
eje de ancho:

- **Display** — Archivo al 125 % de ancho, peso 800, interletrado −0.02em. Titulares
  anchos y bajos, como una etiqueta de prenda.
- **Texto** — Archivo al 100 %, peso 400, 16 px / 1.6. Líneas de máximo ~70 caracteres.
- **Precios** — cifras tabulares (`tabular-nums`) para que no salten al cambiar.

Escala (razón ~1.25): 12 · 14 · 16 · 20 · 25 · 31 · 39 · 49 px, y el titular del inicio
con `clamp(2.75rem, 11vw, 8.5rem)`. Sin mayúsculas sostenidas en etiquetas, sin
"eyebrows" sobre cada título.

## 3. Navegación

```
Escritorio (≥ 768 px)
┌──────────────────────────────────────────────────────────────┐
│ ÓNIX    Catálogo  Ofertas  Contacto        ◐  Ingresar  🛍 3 │
└──────────────────────────────────────────────────────────────┘

Móvil (< 768 px, probado a 360 px)
┌────────────────────────────┐      ┌────────────────────────────┐
│ ÓNIX               🛍 3  ☰ │  ☰→  │ ÓNIX                     ✕ │
└────────────────────────────┘      │                            │
                                    │ Catálogo                   │
                                    │ Ofertas                    │
                                    │ Hombre · Mujer · Unisex ·  │
                                    │ Niños                      │
                                    │ Contacto                   │
                                    │ ───────────────            │
                                    │ Ingresar / Mis pedidos     │
                                    │ Tema: oscuro ◐             │
                                    └────────────────────────────┘
```

- El menú móvil es un panel a pantalla completa que entra desde la derecha
  (Framer Motion), con `role="dialog"`, `aria-modal`, foco atrapado, cierre con Esc, con
  el botón ✕ y al navegar; bloquea el scroll de fondo.
- El carrito es un **panel lateral** (mini carrito) que se abre desde el ícono y también
  al agregar un producto: muestra ítems, cantidades, subtotal y el botón "Ir al checkout".

## 4. Componentes y movimiento

- **Estratos (inicio)**: 9 bandas horizontales de alturas y tonos distintos (grafito,
  pizarra, una veta granate y una lapislázuli). Al cargar, las bandas se depositan una
  tras otra desde la izquierda en ~0,9 s. Es el único movimiento que no responde a una
  acción del usuario; con `prefers-reduced-motion` aparecen quietas.
- **Tarjeta de producto**: imagen 3:4, nombre y precio debajo. Al pasar el mouse (o con
  foco de teclado) la imagen se acerca levemente y aparece una franja "Ver producto"
  desde abajo. Descuento como sello granate; "Sin stock" en gris.
- **Micro-interacciones que responden a acciones**: el contador del carrito late al
  sumar un ítem; "Agregar al carrito" confirma con un check; los paneles (menú, carrito,
  filtros) entran y salen con resorte suave.
- **Filtros del catálogo**: barra lateral en escritorio; en móvil, botón "Filtros" que
  abre una hoja desde abajo.
- **Checkout**: campos con etiqueta visible asociada (`htmlFor`/`id`), medios de pago
  como tarjetas de opción con ícono, resumen fijo a la derecha en escritorio.

## 5. Revisión del plan contra lo genérico

- Primer borrador: negro casi puro + un solo rojo brillante (lo que ya tenía el sitio).
  Es el patrón más repetido de las tiendas "dark". **Cambio:** negro azulado + dos
  acentos minerales apagados; el rojo se reserva para acción y descuento.
- Primer borrador del inicio: titular centrado + dos botones + grilla. **Cambio:**
  titular alineado a la izquierda en ancho expandido, con los estratos como imagen de
  marca (los productos de prueba son placeholders planos y no sostienen un hero de foto).
- Se eliminan las etiquetas en mayúsculas ("HOMBRE · HOMBRE") de las tarjetas.

## 6. Accesibilidad y SEO incluidos en la implementación

- Todos los `<input>`, `<select>` y `<textarea>` con `<label htmlFor>` + `id` (vía
  `useId`), o `aria-label` cuando el campo vive en una fila de tabla.
- `<html lang="es">`, título y descripción, Open Graph, `theme-color`, `robots.txt`,
  título por página.
- Foco visible en todo elemento interactivo; objetivos táctiles de ≥ 44 px en móvil.
- Página 404 y página `/verificar-email` (el enlace del email de verificación ya no
  cae en una pantalla vacía).
