# Portfolio Backend (API)

Este servidor backend gestiona la integración con la API de GitHub mediante GraphQL para obtener los repositorios destacados, optimizado para ejecutarse como **Serverless Function** en Vercel y, en local, como servidor standalone.

## 🚀 Tecnologías

- **Node.js** (v20+) con **TypeScript** (`strict`, ESM `NodeNext`: los imports relativos llevan extensión `.js`).
- **Apollo Server 5** (GraphQL): dos entry points — `src/index.ts` (standalone, `startStandaloneServer`) para local/Docker y `api/index.ts` (handler serverless manual con `executeHTTPGraphQLRequest`) para Vercel.
- **GitHub GraphQL API**: Consulta eficiente de datos de usuario y repositorios (`src/services/github.services.ts`, vía Axios).

## 🔌 API GraphQL propia

Definida en `src/graphql/typeDefs/` con resolvers en `src/graphql/resolvers/`:

| Query | Devuelve |
|---|---|
| `me(username: String!): User` | `login, name, avatarUrl, bio, url` |
| `pinnedRepos(username: String!): [Repository]` | Primeros 6 repos pineados (nombre, descripción, URL, stars, lenguaje, homepage) |
| `recentRepos(username: String!): [Repository]` | 10 repos recientes por fecha de creación |

## ⚙️ Configuración de Entorno

Crea un archivo `.env` en `backend/` (ver `.env.template`):

```env
# Token de GitHub (Lectura de repositorios públicos)
GITHUB_TOKEN=ghp_tu_token_aqui

# Puerto de escucha (Local/Docker)
PORT=3001

# Orígenes permitidos (CORS) - Separados por comas
ALLOWED_ORIGIN=http://localhost:3000
```

> ⚠️ Sin `PORT` en `.env`, el código usa `9000` por defecto (`src/config/env.ts`); los scripts de dev, Docker y Vercel esperan **3001**.

> Fuente de `.env`: **Infisical** (entorno `dev`, ruta `/backend`). Tras `infisical login` en tu terminal: `infisical secrets-manager secrets export --env dev --path /backend --output-file .env`.

## 🛡️ CORS

- **Vercel (`api/index.ts`)**: allowlist exacta = orígenes de `ALLOWED_ORIGIN` + `https://studio.apollographql.com` + `http://localhost:3000`/`3001`. Sin header `Origin`, responde `*`. Las **URL preview de Vercel no se aceptan automáticamente**: añádelas a `ALLOWED_ORIGIN` si las necesitas.
- **Local (`src/index.ts`)**: aplica el CORS por defecto de Apollo standalone.

## 💻 Ejecución Local

### Opción A: Instalación Tradicional

1. **Instalar dependencias**: `pnpm install` (usa la versión de **pnpm v9.15.4** fijada para garantizar compatibilidad con Node 20).
2. **Modo Standalone**: `pnpm run dev` (Disponible en `http://localhost:3001`).
3. **Modo Vercel Dev**: `pnpm run dev:vercel` (Simula funciones serverless localmente).
4. **Verificación**: `pnpm run type-check` y `pnpm test` (Jest, carpeta `__tests__/`).

### Opción B: Usando Docker

Desarrollo (bind mount + hot reload, requiere `.env`):

```bash
docker compose -f docker-compose.dev.yml up --build
docker compose -f docker-compose.dev.yml down -v
```

Producción (imagen runtime mínima, usuario no-root, healthcheck incluido):

```bash
docker compose up --build -d
```

Desde la raíz del repo: `docker compose up --build -d` levanta el stack completo en producción, y `docker compose -f docker-compose.dev.yml up --build` lo levanta en desarrollo.

## 🌍 Despliegue

El despliegue está automatizado mediante **GitHub Actions**. El archivo `vercel.json` configura el constructor `@vercel/node` para procesar el entry point en `api/index.ts`, reescribiendo todas las rutas hacia él. `master` despliega a producción y `dev` a preview, solo si el build de validación pasa (ver `README.md` raíz).

---

Desarrollado por [Ángel Matos](https://github.com/Angelrmatoz)
