import { apiClient } from "./client";

export type EnviarContactoRequest = {
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
  /** Honeypot: campo oculto; un humano lo deja vacio. */
  sitioWeb?: string;
  /** Token de Cloudflare Turnstile (vacio si el captcha esta apagado). */
  captchaToken?: string;
};

export async function enviarContacto(request: EnviarContactoRequest) {
  return apiClient<void>("/api/contacto", { method: "POST", body: JSON.stringify(request) });
}
