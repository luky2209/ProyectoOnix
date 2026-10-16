const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5272");

if (import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL) {
  throw new Error("Falta VITE_API_BASE_URL en el build de produccion.");
}
// Site key de Turnstile: es publica por diseno (va en el HTML). Vacia = captcha apagado.
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "";
// En staging (VITE_NOINDEX=true) evitamos que los motores de busqueda indexen el sitio.
const NOINDEX = import.meta.env.VITE_NOINDEX === "true";

export const config = {
  apiBaseUrl: API_BASE_URL,
  turnstileSiteKey: TURNSTILE_SITE_KEY,
  noindex: NOINDEX,
} as const;