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

export type UsuarioAuth = {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: string;
  emailVerificado: boolean;
};

export type LoginResponse = {
  accessToken: string;
  usuario: UsuarioAuth;
};

export async function login(request: LoginRequest) {
  return apiClient<LoginResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(request) });
}

export async function registrar(request: RegistrarRequest) {
  return apiClient<LoginResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(request) });
}

export async function refresh() {
  return apiClient<LoginResponse>("/api/auth/refresh", { method: "POST" });
}

export async function logout() {
  return apiClient<void>("/api/auth/logout", { method: "POST" });
}

export async function me() {
  return apiClient<UsuarioAuth>("/api/auth/me");
}
