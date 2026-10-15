import { config } from "../config";
import { getAccessToken, setAccessToken, clearAccessToken } from "./authToken";

let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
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
    if (!refreshPromise) {
      refreshPromise = performRefresh().finally(() => {
        refreshPromise = null;
      });
    }
    const newToken = await refreshPromise;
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
      clearAccessToken();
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
