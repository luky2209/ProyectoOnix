import { apiClient } from "./client";

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegistrarRequest = {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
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

export type RolUsuario = "Cliente" | "Empleado" | "Administrador";

export async function login(request: LoginRequest) {
  return apiClient<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(request) });
}

export async function registrar(request: RegistrarRequest) {
  return apiClient<AuthResponse>("/api/auth/registrar", { method: "POST", body: JSON.stringify(request) });
}

export async function refresh() {
  return apiClient<AuthResponse>("/api/auth/refresh", { method: "POST" });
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
