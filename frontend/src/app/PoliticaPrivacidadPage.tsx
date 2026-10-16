import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function PoliticaPrivacidadPage() {
  return (
    <PaginaLegal
      titulo="Politica de Privacidad"
      descripcion="Como recolectamos, usamos y protegemos tus datos personales."
    >
      <SeccionLegal titulo="Responsable del tratamiento">
        <p>
          ONIX es responsable del tratamiento de los datos personales que proporcionas al
          registrarte, comprar o contactarnos. Puedes comunicarte a{" "}
          <strong>privacidad@onyx.local</strong>.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Datos que recolectamos">
        <ul className="list-disc pl-6 space-y-1">
          <li>Nombre, apellido y email (registro).</li>
          <li>Datos de envio (nombre, calle, ciudad, codigo postal, provincia, telefono).</li>
          <li>Historial de pedidos y metodos de pago utilizados.</li>
          <li>Resenas que publiques sobre productos.</li>
          <li>Datos tecnicos: IP, navegador y fecha de acceso (auditoria y seguridad).</li>
        </ul>
      </SeccionLegal>

      <SeccionLegal titulo="Finalidad">
        <p>
          Usamos tus datos para procesar y entregar pedidos, gestionar tu cuenta, verificar
          tu identidad, prevenir fraude, responder consultas y mejorar el servicio. No
          vendemos ni cedemos tus datos a terceros, salvo obligaciones legales o a los
          prestadores estrictamente necesarios para el envio o el pago.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Conservacion">
        <p>
          Conservamos los datos mientras mantienes tu cuenta activa o por el plazo exigido
          por la normativa (facturacion y auditoria). Puedes solicitar la baja o la
          rectificacion en cualquier momento.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Tus derechos">
        <p>
          Tienes derecho a acceder, rectificar, actualizar y suprimir tus datos personales,
          y a revocar el consentimiento. Para ejercerlos, escribenos a{" "}
          <strong>privacidad@onyx.local</strong> o usa el canal de atencion y reclamos.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Seguridad">
        <p>
          Aplicamos cifrado de contrasenas (Argon2id), autenticacion con tokens de corta
          duracion, cabeceras de seguridad, rate limiting y auditoria de acciones sensibles.
          Ningun sistema es 100% invulnerable; te pedimos tambien cuidar tu contrasena.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}
