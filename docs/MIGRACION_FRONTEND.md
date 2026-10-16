# Plan de migración del frontend al diseño NIX

## Objetivo

Reemplazar el frontend actual (`D:\ProyectoPaginaWeb\frontend`) por el diseño
nuevo ubicado en `D:\PruebaFront\frontend`, manteniendo la integración con el
backend ASP.NET Core, el captcha, el cumplimiento legal, la escena 3D y el
panel de administración con badges de notificación.

## Fases

1. **Respaldo** — rama `rediseno-frontend`, backup en `D:\backup_frontend_onyx`.
2. **Base nueva** — copiar `src`, `public`, `index.html`, configs y `package.json`;
   instalar dependencias (`npm install`).
3. **Reintegración API/config** — `config.ts` (Turnstile + `NOINDEX`),
   `auth.ts` (`captchaToken`), `contacto.ts`, `admin.ts`
   (`NotificacionesAdminDto` + `obtenerNotificacionesAdmin`), `refresh` single-flight.
4. **Componentes comunes** — `CaptchaTurnstile`, `CookieBanner`, `StagingBanner`,
   `StagingNoindex` y su inclusión en `Layout`.
5. **Páginas y rutas** — legal (6 páginas), `/verificar-email`, 404, captcha en
   login/contacto, términos en checkout, badges en admin, footer con enlaces legales.
6. **Estilos/assets/SEO** — globals nuevos, favicon, `og-image`, `robots.txt`,
   assets de la piedra 3D.
7. **Validación** — `tsc -b`, `npm run build`, `npm run lint`, `npm audit`,
   flujos end to end.

## Criterios de aceptación

- Build y lint sin errores; `npm audit` en 0 vulnerabilidades.
- Rutas legales, verify-email y 404 funcionan.
- Capac/update auth con captcha y cookie/staging activos.
- Escena 3D (`components/piedra`) carga sin errores.
- Admin con badges y lazy loading.
- Responsive 360 px y `prefers-reduced-motion` en estratos.

## Notas de ejecución

- Backend no se modificó en esta migración.
- `npm install` puede dejar avisos de limpieza por binarios nativos bloqueados en
  Windows; no afectan al build.
- Queda pendiente reskinear las páginas legales (actualmente compilables pero con
  estilo mínimo).
PY