import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function PoliticaPrivacidadPage() {
  return (
    <PaginaLegal
      titulo="PolÃ­tica de Privacidad"
      descripcion="CÃ³mo recolectamos, usamos y protegemos tus datos personales."
    >
      <SeccionLegal titulo="Responsable del tratamiento">
        <p>
          Ã“NIX es responsable del tratamiento de los datos personales que proporcionÃ¡s al
          registrarte, comprar o contactarnos. PodÃ©s comunicarte a{" "}
          <strong>privacidad@onyx.local</strong>.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Datos que recolectamos">
        <ul className="list-disc pl-6 space-y-1">
          <li>Nombre, apellido y email (registro).</li>
          <li>Datos de envÃ­o (nombre, calle, ciudad, cÃ³digo postal, provincia, telÃ©fono).</li>
          <li>Historial de pedidos y mÃ©todos de pago utilizados.</li>
          <li>ReseÃ±as que publiques sobre productos.</li>
          <li>Datos tÃ©cnicos: IP, navegador y fecha de acceso (auditorÃ­a y seguridad).</li>
        </ul>
      </SeccionLegal>

      <SeccionLegal titulo="Finalidad">
        <p>
          Usamos tus datos para procesar y entregar pedidos, gestionar tu cuenta, verificar tu
          identidad, prevenir fraude, responder consultas y mejorar el servicio. No vendemos
          ni cedemos tus datos a terceros, salvo obligaciones legales o a los prestadores
          estrictamente necesarios para el envÃ­o o el pago.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="ConservaciÃ³n">
        <p>
          Conservamos los datos mientras mantenÃ©s tu cuenta activa o por el plazo exigido
          por la normativa (facturaciÃ³n y auditorÃ­a). PodÃ©s solicitar la baja o la
          rectificaciÃ³n en cualquier momento.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Tus derechos">
        <p>
          TenÃ©s derecho a acceder, rectificar, actualizar y suprimir tus datos personales, y
          a revocar el consentimiento. Para ejercerlos, escribinos a{" "}
          <strong>privacidad@onyx.local</strong> o usÃ¡ el canal de atenciÃ³n y reclamos.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="Seguridad">
        <p>
          Aplicamos cifrado de contraseÃ±as (Argon2id), autenticaciÃ³n con tokens de corta
          duraciÃ³n, cabeceras de seguridad, rate limiting y auditorÃ­a de acciones sensibles.
          NingÃºn sistema es 100% invulnerable; te pedimos tambiÃ©n cuidar tu contraseÃ±a.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}

