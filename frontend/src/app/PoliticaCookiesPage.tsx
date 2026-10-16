import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function PoliticaCookiesPage() {
  return (
    <PaginaLegal
      titulo="PolÃ­tica de Cookies"
      descripcion="QuÃ© cookies usa Ã“NIX y para quÃ©."
    >
      <SeccionLegal titulo="QuÃ© son las cookies">
        <p>
          Las cookies son pequeÃ±os archivos que se guardan en tu navegador. Ã“NIX las usa
          Ãºnicamente para mantener tu sesiÃ³n iniciada y el carrito, y para recordar
          preferencias de interfaz (tema claro/oscuro).
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Cookies que usamos">
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <strong>SesiÃ³n y autenticaciÃ³n:</strong> token de refresco en cookie httpOnly,
            Secure y SameSite=Strict. Esencial para mantener tu sesiÃ³n.
          </li>
          <li>
            <strong>Carrito de compras:</strong> guardado en tu navegador (localStorage) para
            no perder los Ã­tems al cerrar la pestaÃ±a.
          </li>
          <li>
            <strong>Preferencias de interfaz:</strong> modo claro/oscuro.
          </li>
        </ul>
      </SeccionLegal>

      <SeccionLegal titulo="Cookies de terceros">
        <p>
          El widget de Cloudflare Turnstile (captcha en registro, login y contacto) puede
          generar cookies propias de Cloudflare. Ã“NIX no controla esas cookies; consultÃ¡ la
          polÃ­tica de privacidad de Cloudflare.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="CÃ³mo desactivarlas">
        <p>
          PodÃ©s borrar o bloquear cookies desde la configuraciÃ³n de tu navegador. Si lo
          hacÃ©s, es posible que tengas que volver a iniciar sesiÃ³n o que el carrito se vacÃ­e.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}

