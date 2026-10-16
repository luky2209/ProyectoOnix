import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function TerminosCompraPage() {
  return (
    <PaginaLegal
      titulo="Terminos de Compra"
      descripcion="Condiciones especificas aplicables a cada pedido."
    >
      <SeccionLegal titulo="Confirmacion del pedido">
        <p>
          Al hacer clic en "Confirmar pedido" aceptas estos terminos, los Terminos y
          Condiciones y la Politica de Privacidad. Recibiras por email la confirmacion con
          el numero de pedido.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Precios e impuestos">
        <p>
          Todos los precios incluyen IVA. El IVA se detalla en el resumen del pedido. Si
          aplicas un cupon valido, el descuento se calcula sobre el subtotal; el IVA se
          calcula sobre el neto resultante.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Pagos">
        <p>
          El pedido se procesa una vez acreditado el pago. Los metodos disponibles son los
          indicados en el checkout. Ante rechazo del pago, el pedido no se confirma y no se
          reserva stock.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Stock y cancelaciones">
        <p>
          Confirmamos la disponibilidad en el momento de la compra. Si un item no esta
          disponible, te contactamos para ofrecerte alternativas o cancelar y reembolsar.
          El administrador puede cancelar un pedido pendiente; en ese caso se repone el
          stock y se reembolsa el pago (si hubiera).
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Cambios y devoluciones">
        <p>
          Aceptamos cambios o devoluciones dentro de los 30 dias de recibida la mercaderia,
          con etiqueta original y sin uso. Tambien puedes ejercer el derecho de
          arrepentimiento dentro de los 10 dias corridos desde la recepcion
          (ver Boton de Arrepentimiento).
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Reembolsos">
        <p>
          Los reembolsos se realizan por el mismo medio utilizado para el pago, en un plazo
          de hasta 14 dias habiles desde la aceptacion de la devolucion.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}
