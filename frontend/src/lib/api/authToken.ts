type Listener = () => void;

let accessToken: string | null = null;
const expiredListeners = new Set<Listener>();

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}

// Notifica a la UI que la sesion expiro (sin token utilizable). La limpieza comun
// (clearAccessToken) no emite evento para evitar cierres prematuros al cerrar sesion.
export function expireAccessToken(): void {
  accessToken = null;
  for (const listener of expiredListeners) listener();
}

export function subscribeExpired(listener: Listener): () => void {
  expiredListeners.add(listener);
  return () => expiredListeners.delete(listener);
}