import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getAccessToken, setAccessToken, clearAccessToken } from "../lib/api/authToken";
import { login as apiLogin, registrar as apiRegistrar, refresh as apiRefresh, logout as apiLogout, me as apiMe, type UsuarioAuth, type LoginRequest, type RegistrarRequest } from "../lib/api/auth";

type AuthContextType = {
  usuario: UsuarioAuth | null;
  cargando: boolean;
  login: (req: LoginRequest) => Promise<void>;
  registrar: (req: RegistrarRequest) => Promise<void>;
  logout: () => Promise<void>;
  actualizarUsuario: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAuth | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function boot() {
      try {
        if (!getAccessToken()) {
          try {
            const resp = await apiRefresh();
            if (resp?.accessToken) {
              setAccessToken(resp.accessToken);
            }
          } catch {
          }
        }
        if (getAccessToken()) {
          const u = await apiMe();
          setUsuario(u);
        }
      } catch {
        clearAccessToken();
        setUsuario(null);
      } finally {
        setCargando(false);
      }
    }
    boot();
  }, []);

  async function login(req: LoginRequest) {
    const resp = await apiLogin(req);
    setAccessToken(resp.accessToken);
    setUsuario(resp.usuario);
  }

  async function registrar(req: RegistrarRequest) {
    const resp = await apiRegistrar(req);
    setAccessToken(resp.accessToken);
    setUsuario(resp.usuario);
  }

  async function logout() {
    try {
      await apiLogout();
    } catch {}
    clearAccessToken();
    setUsuario(null);
  }

  async function actualizarUsuario() {
    if (!getAccessToken()) return;
    try {
      const u = await apiMe();
      setUsuario(u);
    } catch {
      clearAccessToken();
      setUsuario(null);
    }
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, registrar, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
