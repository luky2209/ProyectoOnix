import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function TerminosCondicionesPage() {
  return (
    <PaginaLegal
      titulo="Terminos y Condiciones"
      descripcion="Al usar el sitio ONIX, aceptas estos terminos. Leelos con atencion antes de comprar."
    >
      <SeccionLegal titulo="1. Objeto">
        <p>
          Este sitio es una tienda de ropa online (en adelante, "ONIX" o "la Tienda"). Toda
          compra realizada se rige por estos Terminos y Condiciones y por la legislacion
          vigente en la Republica Argentina, incluyendo la Ley 24.240 de Defensa del Consumidor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="2. Registro y cuenta">
        <p>
          Para comprar debes crear una cuenta con datos reales y mantener la contrasena en
          secreto. Sos responsable de toda actividad realizada desde tu cuenta. Podemos
          suspender o bloquear cuentas que provoquen dano, fraude o incumplimiento de estos
          terminos.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="3. Productos y precios">
        <p>
          Los productos se muestran con su precio final en ARS, IVA incluido. Las imagenes
          son ilustrativas y pueden tener leves diferencias de color. Nos reservamos el
          derecho de modificar precios y discontinuar productos sin previo aviso; el precio
          aplicable es el vigente al confirmar el pedido.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="4. Stock">
        <p>
          La disponibilidad se actualiza en tiempo real. Si un producto se agota despues de
          agregarse al carrito pero antes de confirmar la compra, te avisamos y no se cobra
          ese item. Si se cancela por falta de stock, se reembolsa el monto correspondiente.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="5. Pagos">
        <p>
          Los pagos son simulados a fines de demostracion / portafolio. En la version
          definitiva se aceptaran los medios indicados en el checkout (tarjeta, transferencia,
          efectivo y MercadoPago). El pedido se confirma cuando el pago se acredita.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="6. Envios">
        <p>
          El costo y plazo de envio se informan al confirmar el pedido. Realizamos envios a
          todo el pais salvo indicacion contraria. Los plazos son estimados y pueden variar
          por causa de fuerza mayor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="7. Modificaciones">
        <p>
          Podemos actualizar estos terminos en cualquier momento. Las nuevas versiones se
          publican en esta pagina con la fecha de vigencia. El uso continuado del sitio
          implica la aceptacion de los cambios.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="8. Contacto">
        <p>
          Para consultas generales: <strong>contacto@onyx.local</strong>. Para reclamos,
          ejercicio de derechos o boton de arrepentimiento, ingresa en el{" "}
          <a href="/atencion-y-reclamos" className="text-accent hover:underline">
            canal de atencion y reclamos
          </a>
          .
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}
