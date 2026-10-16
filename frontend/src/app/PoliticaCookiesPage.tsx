import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function PoliticaCookiesPage() {
  return (
    <PaginaLegal
      titulo="Politica de Cookies"
      descripcion="Que cookies usa ONIX y para que."
    >
      <SeccionLegal titulo="Que son las cookies">
        <p>
          Las cookies son pequenos archivos que se guardan en tu navegador. ONIX las usa
          unicamente para mantener tu sesion iniciada y el carrito, y para recordar
          preferencias de interfaz (tema claro/oscuro).
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Cookies que usamos">
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <strong>Sesion y autenticacion:</strong> token de refresco en cookie httpOnly,
            Secure y SameSite=Strict. Esencial para mantener tu sesion.
          </li>
          <li>
            <strong>Carrito de compras:</strong> guardado en tu navegador (localStorage) para
            no perder los items al cerrar la pestana.
          </li>
          <li>
            <strong>Preferencias de interfaz:</strong> modo claro/oscuro.
          </li>
        </ul>
      </SeccionLegal>

      <SeccionLegal titulo="Cookies de terceros">
        <p>
          El widget de Cloudflare Turnstile (captcha en registro, login y contacto) puede
          generar cookies propias de Cloudflare. ONIX no controla esas cookies; consulta la
          politica de privacidad de Cloudflare.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Como desactivarlas">
        <p>
          Podes borrar o bloquear cookies desde la configuracion de tu navegador. Si lo
          haces, es posible que tengas que volver a iniciar sesion o que el carrito se vacie.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}
