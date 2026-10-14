const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5272";

export const config = {
  apiBaseUrl: API_BASE_URL,
} as const;