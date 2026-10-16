import { config } from "../config";
import { getAccessToken, setAccessToken, expireAccessToken } from "./authToken";

// El refresh token rota en cada uso: si dos pedidos de refresco salen a la vez con el
// mismo token, el servidor rechaza el segundo por reuso y la sesion se cae. Por eso todo
// refresco del front pasa por aca, que comparte una unica peticion en curso.
let refrescoEnCurso: Promise<string | null> | null = null;

async function ejecutarRefresh(): Promise<string | null> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.accessToken) {
      setAccessToken(data.accessToken);
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

/** Refresca la sesion con la cookie httpOnly. Devuelve el nuevo access token, o null. */
export function refrescarSesion(): Promise<string | null> {
  if (!refrescoEnCurso) {
    refrescoEnCurso = ejecutarRefresh().finally(() => {
      refrescoEnCurso = null;
    });
  }
  return refrescoEnCurso;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${config.apiBaseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const isAuthEndpoint = endpoint.startsWith("/api/auth/");

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && !isAuthEndpoint) {
    const newToken = await refrescarSesion();
    if (newToken) {
      const retryHeaders = new Headers(options.headers);
      if (!retryHeaders.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
        retryHeaders.set("Content-Type", "application/json");
      }
      retryHeaders.set("Authorization", `Bearer ${newToken}`);

      const retryResponse = await fetch(url, {
        ...options,
        headers: retryHeaders,
        credentials: "include",
      });

      if (!retryResponse.ok) {
        let errorMessage = retryResponse.statusText;
        try {
          const problem = await retryResponse.json();
          if (problem?.detail) errorMessage = problem.detail;
          else if (problem?.title) errorMessage = problem.title;
        } catch {}
        throw new Error(errorMessage || `Error ${retryResponse.status}`);
      }

      if (retryResponse.status === 204) return undefined as T;
      try {
        return (await retryResponse.json()) as T;
      } catch {
        return undefined as T;
      }
    } else {
      // La sesion ya no se puede refrescar: notificar a la UI para cerrar sesion.
      expireAccessToken();
    }
  }

  if (!response.ok) {
    let errorMessage = response.statusText;
    try {
      const problem = await response.json();
      if (problem?.detail) {
        errorMessage = problem.detail;
      } else if (problem?.title) {
        errorMessage = problem.title;
      }
    } catch {}
    throw new Error(errorMessage || `Error ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return undefined as T;
  }
}
