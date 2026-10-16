import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function TerminosCondicionesPage() {
  return (
    <PaginaLegal
      titulo="TÃ©rminos y Condiciones"
      descripcion="Al usar el sitio Ã“NIX, aceptÃ¡s estos tÃ©rminos. LeÃ©los con atenciÃ³n antes de comprar."
    >
      <SeccionLegal titulo="1. Objeto">
        <p>
          Este sitio es una tienda de ropa online (en adelante, "Ã“NIX" o "la Tienda"). Toda
          compra realizada se rige por estos TÃ©rminos y Condiciones y por la legislaciÃ³n
          vigente en la RepÃºblica Argentina, incluyendo la Ley 24.240 de Defensa del Consumidor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="2. Registro y cuenta">
        <p>
          Para comprar debÃ©s crear una cuenta con datos reales y mantener la contraseÃ±a
          en secreto. Sos responsable de toda actividad realizada desde tu cuenta. Podemos
          suspender o bloquear cuentas que provoquen daÃ±o, fraude o incumplimiento de
          estos tÃ©rminos.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="3. Productos y precios">
        <p>
          Los productos se muestran con su precio final en ARS, IVA incluido. Las imÃ¡genes
          son ilustrativas y pueden tener leves diferencias de color. Nos reservamos el
          derecho de modificar precios y discontinuar productos sin previo aviso; el precio
          aplicable es el vigente al momento de confirmar el pedido.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="4. Stock">
        <p>
          La disponibilidad se actualiza en tiempo real. Si un producto se agota despuÃ©s
          de agregarse al carrito pero antes de confirmar la compra, te avisaremos y no
          se cobrarÃ¡ ese Ã­tem. En caso de cancelaciÃ³n por falta de stock, te reembolsaremos
          el monto correspondiente.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="5. Pagos">
        <p>
          Los pagos son simulados a fines de demostraciÃ³n/portafolio. En la versiÃ³n
          definitiva se aceptarÃ¡n los medios indicados en el checkout (tarjeta, transferencia,
          efectivo y MercadoPago). El pedido se confirma cuando el pago se acredita.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="6. EnvÃ­os">
        <p>
          El costo y plazo de envÃ­o se informan al confirmar el pedido. Realizamos envÃ­os
          a todo el paÃ­s salvo indicaciÃ³n contraria. Los plazos son estimados y pueden variar
          por causa de fuerza mayor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="7. Modificaciones">
        <p>
          Podemos actualizar estos tÃ©rminos en cualquier momento. Las nuevas versiones se
          publican en esta pÃ¡gina con la fecha de vigencia. Tu uso continuado del sitio
          implica la aceptaciÃ³n de los cambios.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="8. Contacto">
        <p>
          Para consultas generales: <strong>contacto@onyx.local</strong>. Para reclamos,
          ejercicio de derechos o botÃ³n de arrepentimiento, ingresÃ¡ en el{" "}
          <a href="/atencion-y-reclamos" className="text-accent hover:underline">
            canal de atenciÃ³n y reclamos
          </a>
          .
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}

