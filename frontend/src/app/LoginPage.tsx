import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const { login, registrar } = useAuth();
  const navigate = useNavigate();

  const [datos, setDatos] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      if (modo === "login") {
        await login({ email: datos.email, password: datos.password });
      } else {
        await registrar({
          nombre: datos.nombre,
          apellido: datos.apellido,
          email: datos.email,
          password: datos.password,
        });
      }
      navigate(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al autenticar");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-lg border border-border bg-bg-surface p-8">
        <h1 className="text-2xl font-semibold text-text-primary">
          {modo === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>
        {error && <div className="mt-4 rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</div>}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {modo === "registro" && (
            <>
              <div>
                <label className="block text-sm text-text-secondary">Nombre</label>
                <input
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={datos.nombre}
                  onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary">Apellido</label>
                <input
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={datos.apellido}
                  onChange={(e) => setDatos({ ...datos, apellido: e.target.value })}
                  required
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-sm text-text-secondary">Email</label>
            <input
              type="email"
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.email}
              onChange={(e) => setDatos({ ...datos, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary">Contraseña</label>
            <input
              type="password"
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.password}
              onChange={(e) => setDatos({ ...datos, password: e.target.value })}
              required
            />
          </div>
          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {cargando ? "Cargando..." : modo === "login" ? "Ingresar" : "Registrarse"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-text-secondary">
          {modo === "login" ? "¿No tenés cuenta?" : "¿Ya tenés cuenta?"}{" "}
          <button
            className="text-accent hover:opacity-80"
            onClick={() => setModo(modo === "login" ? "registro" : "login")}
          >
            {modo === "login" ? "Registrate" : "Inicia sesión"}
          </button>
        </p>
      </div>
    </div>
  );
}
