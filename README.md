# Ángel Matos - Full Stack Portfolio

Este repositorio contiene mi portafolio profesional, dividido en una arquitectura de Frontend (Next.js) y Backend (Apollo Server/GraphQL), totalmente automatizado con CI/CD.

El backend no persiste datos: actúa como proxy GraphQL ante la API de GitHub (repos pineados, repos recientes y datos del usuario) para no exponer el token en el cliente.

## 📂 Estructura del Repositorio

- **`/frontend`**: Aplicación web construida con **Next.js 16**, **Tailwind CSS v4** y **Motion**.
- **`/backend`**: API GraphQL construida con **Node.js**, **Apollo Server** y **TypeScript**. Dos entry points: servidor standalone local (`src/index.ts`) y Serverless Function en Vercel (`api/index.ts`).
- **`/.github/workflows`**: Automatización de pruebas, builds y despliegues con **GitHub Actions**.
- **`AGENTS.md`**: Contexto técnico del repo para agentes de código (arquitectura, comandos, convenciones).

## 🚀 Inicio Rápido

### Opción A: Usando Docker (Recomendado)

El `docker-compose.yml` de la raíz levanta **producción** (frontend + backend, imágenes runtime mínimas). Requiere `backend/.env` (ver plantilla en `backend/.env.template`) y las `NEXT_PUBLIC_*` del frontend como build args vía `--env-file`:

```bash
# Producción: frontend (http://localhost:3000) y backend (http://localhost:3001)
docker compose --env-file frontend/.env up --build -d
docker compose down        # apagar (añade -v para borrar también volúmenes)
```

Para **desarrollo** (bind mounts y hot reload) usa el compose `.dev` de la raíz:

```bash
docker compose -f docker-compose.dev.yml up --build
docker compose -f docker-compose.dev.yml down -v
```

También puedes levantar cada servicio de producción por separado desde su carpeta (`cd backend && docker compose up --build -d`, igual para `frontend/`; ver README de cada uno).

> ⚠️ El código lee `PORT` con default `9000` (`backend/src/config/env.ts`), pero scripts, Docker y Vercel dev usan **3001**: fija siempre `PORT=3001` en `backend/.env`.

---

### Opción B: Instalación Local

#### 1. Clonar el proyecto

```bash
git clone https://github.com/Angelrmatoz/angel-dev.git
cd angel-dev
```

#### 2. Configurar el Backend

```bash
cd backend
pnpm install
# Crear .env con GITHUB_TOKEN, PORT=3001 y ALLOWED_ORIGIN=http://localhost:3000 (ver .env.template)
# o descargarlo de Infisical tras `infisical login` en tu terminal:
# infisical secrets-manager secrets export --env dev --path /backend --output-file .env
pnpm run dev          # standalone
# o bien:
pnpm run dev:vercel   # simula la función serverless de Vercel
```

_Backend corriendo en `http://localhost:3001`_

#### 3. Configurar el Frontend

```bash
cd ../frontend
pnpm install
# Crear .env con NEXT_PUBLIC_API_URL=http://localhost:3001 (ver .env.template)
# o descargarlo de Infisical: infisical secrets-manager secrets export --env dev --path /frontend --output-file .env
pnpm run dev
```

_Frontend corriendo en `http://localhost:3000`_

#### Verificación

```bash
# backend
pnpm run type-check && pnpm test        # tsc --noEmit + Jest

# frontend
pnpm run type-check && pnpm run lint && pnpm run test:e2e
```

## � Pipeline de CI/CD (GitHub Actions)

El proyecto cuenta con un flujo de trabajo automatizado que garantiza la estabilidad:

1. **Validación**: Cada `push` o PR contra `master`/`dev` corre en paralelo: backend (type-check, pruebas Jest y build), frontend (lint, type-check y build) y e2e (Playwright).
2. **Despliegue Inteligente**:
   - **Rama `master`**: Despliegue automático a **Producción** en Vercel.
   - **Rama `dev`**: Despliegue automático a **Preview** en Vercel para pruebas.
3. **Versatilidad**: El despliegue solo ocurre si los tres jobs de validación pasan (`deploy needs [backend, frontend, e2e]`).
4. **Calidad de código**: workflow de Qodana (`.github/workflows/qodana_code_quality.yml`, configuración en `qodana.yaml`).

## 🛠️ Configuración de Despliegue (GitHub Secrets)

Para que el pipeline funcione, se requieren los siguientes Secrets en GitHub:

- `VERCEL_TOKEN`: Token de acceso personal de Vercel.
- `VERCEL_ORG_ID`: ID de tu equipo/usuario en Vercel.
- `VERCEL_PROJECT_ID_FRONTEND`: ID del proyecto frontend.
- `VERCEL_PROJECT_ID_BACKEND`: ID del proyecto backend.

## �🔌 Conexión Frontend-Backend

El frontend (`components/Projects.tsx`) pide los repos pineados al backend GraphQL con una lógica de **fallback inteligente**:

1. Intenta conectar a `NEXT_PUBLIC_API_URL` (en desarrollo local: `http://localhost:3001`).
2. Si esa URL falla y está definida `NEXT_PUBLIC_API_VERCEL_URL`, reintenta contra la API de producción en Vercel.

Esto permite probar cambios locales o usar la API de producción sin cambiar el código. Nota: en un despliegue público, `NEXT_PUBLIC_API_URL` debe apuntar a un backend alcanzable desde el navegador del visitante.

---

Desarrollado por [Ángel Matos](https://github.com/Angelrmatoz) - 2026
