export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-text-secondary">
            © {new Date().getFullYear()} ONIX. Todos los derechos reservados.
          </p>
          <p className="text-sm text-text-secondary">
            Tienda de ropa con foco en seguridad
          </p>
        </div>
      </div>
    </footer>
  );
}