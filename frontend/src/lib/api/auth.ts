import { apiClient, refrescarSesion } from "./client";

export type LoginRequest = {
  email: string;
  password: string;
  /** Token de Cloudflare Turnstile (vacio si el captcha esta apagado). */
  captchaToken?: string;
};

export type RegistrarRequest = {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  /** Token de Cloudflare Turnstile (vacio si el captcha esta apagado). */
  captchaToken?: string;
};

/** Respuesta de login/registrar/refresh. El refresh token viaja en cookie httpOnly, nunca en el cuerpo. */
export type AuthResponse = {
  accessToken: string;
  userId: string;
  email: string;
  nombreCompleto: string;
  rol: string;
};

/** Perfil del usuario segun GET /api/auth/me. */
export type Usuario = {
  id: string;
  email: string;
  nombreCompleto: string;
  rol: string;
  emailVerificado: boolean;
};

export async function login(request: LoginRequest) {
  return apiClient<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(request) });
}

export async function registrar(request: RegistrarRequest) {
  return apiClient<AuthResponse>("/api/auth/registrar", { method: "POST", body: JSON.stringify(request) });
}

/**
 * Refresca la sesion con la cookie httpOnly. Devuelve el nuevo access token o null.
 * Delega en refrescarSesion para compartir una unica peticion en curso (ver client.ts).
 */
export function refresh() {
  return refrescarSesion();
}

export async function logout() {
  return apiClient<void>("/api/auth/logout", { method: "POST" });
}

export async function me() {
  return apiClient<Usuario>("/api/auth/me");
}

export async function verificarEmail(token: string) {
  return apiClient<string>(`/api/auth/verificar-email?token=${encodeURIComponent(token)}`);
}
