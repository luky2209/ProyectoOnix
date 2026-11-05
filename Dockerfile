# syntax=docker/dockerfile:1

# ---------- Frontend ----------
FROM node:22-slim AS frontend
WORKDIR /src/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./

# En produccion la API sirve el frontend: mismo origen, sin CORS ni cookies
# cruzadas. VITE_API_BASE_URL vacia significa "mismo origen".
ARG VITE_API_BASE_URL=""
ARG VITE_TURNSTILE_SITE_KEY=""
ARG VITE_NOINDEX="true"
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_TURNSTILE_SITE_KEY=${VITE_TURNSTILE_SITE_KEY}
ENV VITE_NOINDEX=${VITE_NOINDEX}

RUN npm run build

# ---------- Backend ----------
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/ ./backend/
COPY --from=frontend /src/frontend/dist/ ./backend/src/Onyx.Api/wwwroot/

RUN dotnet publish backend/src/Onyx.Api/Onyx.Api.csproj \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false

# ---------- Runtime ----------
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

# El usuario no-root "app" ya existe en la imagen oficial. Se le da permiso de
# escritura para las imagenes que sube el admin (aunque en el plan gratis se
# pierden al redeployar).
RUN chown -R app:app /app
USER app

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://0.0.0.0:10000
EXPOSE 10000

# Render (y otros PaaS) inyectan PORT. Se respeta si existe; si no, 10000.
ENTRYPOINT ["sh", "-c", "ASPNETCORE_URLS=http://0.0.0.0:${PORT:-10000} exec dotnet Onyx.Api.dll"]
