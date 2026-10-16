import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { getAccessToken, setAccessToken, clearAccessToken, subscribeExpired } from "../lib/api/authToken";
import {
  login as apiLogin,
  registrar as apiRegistrar,
  refresh as apiRefresh,
  logout as apiLogout,
  me as apiMe,
  type Usuario,
  type LoginRequest,
  type RegistrarRequest,
} from "../lib/api/auth";

type AuthContextType = {
  usuario: Usuario | null;
  cargando: boolean;
  esAdmin: boolean;
  esEmpleado: boolean;
  login: (req: LoginRequest) => Promise<void>;
  registrar: (req: RegistrarRequest) => Promise<void>;
  logout: () => Promise<void>;
  actualizarUsuario: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  /** Trae el perfil completo (incluye emailVerificado) y lo guarda. */
  const cargarPerfil = useCallback(async () => {
    const u = await apiMe();
    setUsuario(u);
  }, []);

  useEffect(() => {
    async function boot() {
      try {
        // Al recargar, el access token vive solo en memoria: se pide uno nuevo
        // usando la cookie httpOnly de refresh.
        if (!getAccessToken()) {
          const token = await apiRefresh();
          if (token) {
            setAccessToken(token);
          }
        }
        if (getAccessToken()) {
          await cargarPerfil();
        }
      } catch {
        // No hay sesion valida: arrancar como anonimo es el resultado esperado.
        clearAccessToken();
        setUsuario(null);
      } finally {
        setCargando(false);
      }
    }
    boot();
  }, [cargarPerfil]);

  async function login(req: LoginRequest) {
    const resp = await apiLogin(req);
    setAccessToken(resp.accessToken);
    await cargarPerfil();
  }

  async function registrar(req: RegistrarRequest) {
    const resp = await apiRegistrar(req);
    setAccessToken(resp.accessToken);
    await cargarPerfil();
  }

  async function logout() {
    try {
      await apiLogout();
    } catch {
      // Aunque falle el aviso al servidor, la sesion local se cierra igual.
    }
    clearAccessToken();
    setUsuario(null);
  }

  async function actualizarUsuario() {
    if (!getAccessToken()) return;
    try {
      await cargarPerfil();
    } catch {
      clearAccessToken();
      setUsuario(null);
    }
  }

  // Cuando la sesion expira en segundo plano (token no refrescable), cerrar sesion
  // y redirigir al ingreso sin esperar a una accion del usuario.
  useEffect(() => {
    const unsubscribe = subscribeExpired(() => {
      setUsuario(null);
      if (window.location.pathname !== "/ingresar") {
        window.location.href = "/ingresar";
      }
    });
    return unsubscribe;
  }, []);

  const esAdmin = usuario?.rol === "Administrador";
  const esEmpleado = usuario?.rol === "Empleado";

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, esAdmin, esEmpleado, login, registrar, logout, actualizarUsuario }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
