import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function TerminosCompraPage() {
  return (
    <PaginaLegal
      titulo="TÃ©rminos de Compra"
      descripcion="Condiciones especÃ­ficas aplicables a cada pedido."
    >
      <SeccionLegal titulo="ConfirmaciÃ³n del pedido">
        <p>
          Al hacer clic en "Confirmar pedido" aceptÃ¡s estos tÃ©rminos, los TÃ©rminos y
          Condiciones y la PolÃ­tica de Privacidad. RecibirÃ¡s por email la confirmaciÃ³n con el
          nÃºmero de pedido.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Precios e impuestos">
        <p>
          Todos los precios incluyen IVA. El IVA se detalla en el resumen del pedido. Si
          aplicÃ¡s un cupÃ³n vÃ¡lido, el descuento se calcula sobre el subtotal; el IVA se
          calcula sobre el neto resultante.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Pagos">
        <p>
          El pedido se procesa una vez acreditado el pago. Los mÃ©todos disponibles son los
          indicados en el checkout. Ante rechazo del pago, el pedido no se confirma y no se
          reserva stock.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Stock y cancelaciones">
        <p>
          Confirmamos la disponibilidad en el momento de la compra. Si un Ã­tem no estÃ¡
          disponible, te contactamos para ofrecerte alternativas o cancelar y reembolsar.
          El administrador puede cancelar un pedido pendiente; en ese caso se repone el
          stock y se reembolsa el pago (si hubiera).
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Cambios y devoluciones">
        <p>
          Aceptamos cambios o devoluciones dentro de los 30 dÃ­as de recibida la
          mercaderÃ­a, con etiqueta original y sin uso. TambiÃ©n podÃ©s ejercer el derecho de
          arrepentimiento dentro de los 10 dÃ­as corridos desde la recepciÃ³n
          (ver BotÃ³n de Arrepentimiento).
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Reembolsos">
        <p>
          Los reembolsos se realizan por el mismo medio utilizado para el pago, en un plazo
          de hasta 14 dÃ­as hÃ¡biles desde la aceptaciÃ³n de la devoluciÃ³n.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}

