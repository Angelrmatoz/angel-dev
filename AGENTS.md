# AGENTS.md — angel-dev

Portafolio profesional full-stack de Ángel Matos. Frontend Next.js + backend GraphQL (Apollo) que proxya la API de GitHub. Sin base de datos. Sin autenticación propia.

## Fuente de verdad (orden de prioridad)

1. Código y `package.json` de cada subproyecto.
2. Este archivo.
3. `README.md` raíz, `frontend/README.md`, `backend/README.md`.

Los README están desactualizados en varios puntos (ver "Discrepancias conocidas"). Ante conflicto, gana el código.

## CodeGraph

- Índice ya existe en `.codegraph/` (`codegraph.db`, `config.json`). Indexa `*.ts/tsx/js/jsx` y otros lenguajes; excluye `node_modules`, `.next`, `dist`, etc. No leer `codegraph.db` a mano.
- Usar primero el MCP `codegraph_explore` para preguntas de arquitectura, símbolos y flujos ("cómo funciona X", "dónde se define Y", "qué llama a Z"). Devuelve fuente verbatim + call path + blast radius. No repetir con grep/read lo ya devuelto.
- Si CodeGraph indica archivos editados sin reindexar (~1s de lag tras escribir), leer directamente solo esos archivos.
- Consultas útiles: `backend api/index.ts typeDefs resolvers`, `Projects pinnedRepos NEXT_PUBLIC_API_URL`, `routing locales messages i18n proxy`.

## Estructura

```text
angel-dev/
├── frontend/                  # Next.js (puerto 3000)
│   ├── app/
│   │   ├── layout.tsx         # passthrough obligatorio (hay segmento [locale])
│   │   ├── page.tsx           # redirect "/" → "/es"
│   │   └── [locale]/
│   │       ├── layout.tsx     # html real: fuentes Geist, Footer, NextIntlClientProvider (sin header)
│   │       └── page.tsx       # Home: hero terminal + Experience + Education + Projects
│   ├── components/            # Experience, Education, Projects, Footer (sin header por diseño)
│   │   └── ui/                # componentes vendorizados (shadcn/Aceternity): badge, alert, card-hover-effect, etc.
│   ├── i18n/                  # routing.ts (next-intl), request.ts
│   ├── messages/              # en.json, es.json — mantener paridad de claves
│   ├── lib/utils.ts           # cn() (clsx + tailwind-merge)
│   ├── proxy.ts               # proxy next-intl por locale
│   ├── e2e/                   # Playwright
│   └── next.config.ts         # output standalone, reactStrictMode, imágenes remotas solo cdn.jsdelivr.net
├── backend/                   # Apollo GraphQL (puerto 3001 en dev/docker/vercel)
│   ├── api/index.ts           # entry Vercel serverless (handler manual + CORS manual)
│   ├── src/
│   │   ├── index.ts           # entry standalone local (`startStandaloneServer`)
│   │   ├── config/env.ts      # PORT, GITHUB_TOKEN, ALLOWED_ORIGIN (dotenv)
│   │   ├── graphql/
│   │   │   ├── typeDefs/      # index.ts (root), user.ts, repo.ts
│   │   │   ├── resolvers/     # index.ts, user.ts, repo.ts
│   │   │   └── context.ts     # devuelve {} — sin auth, reservado
│   │   └── services/github.services.ts  # axios → GitHub GraphQL API
│   └── __tests__/resolvers.test.ts      # Jest
├── .github/workflows/         # ci.yml, qodana_code_quality.yml
├── docker-compose.yml         # raíz: prod frontend+backend
├── docker-compose.dev.yml     # raíz: dev frontend+backend (bind mounts)
├── qodana.yaml
└── .codegraph/
```

Alias frontend: `@/*` → raíz de `frontend/` (`tsconfig.json`).

## Stack real (package.json, no README)

| | Frontend (`frontend/package.json`) | Backend (`backend/package.json`) |
|---|---|---|
| Runtime | Node 20, pnpm `9.15.4` (fijado `packageManager`) | Node 20, pnpm `9.15.4` |
| Core | Next `16.4.5`, React `19.2.3`, TypeScript strict | Apollo Server `^5.4.0`, `graphql ^16.12.0`, TypeScript strict |
| UI | Tailwind CSS v4 (`@tailwindcss/postcss`), `motion` (`motion/react`, no `framer-motion`), Radix, Lucide React, Tabler Icons | — |
| i18n | `next-intl 4.9.2` | — |
| HTTP | `fetch` nativo en `Projects.tsx` | `startStandaloneServer` (local) / handler Vercel manual (prod). `express@5` está en deps pero `src/index.ts` ya no crea app Express |

Cada subproyecto tiene su propio `pnpm-lock.yaml`. Usar solo pnpm. No mezclar lockfiles.

## Flujo de datos (único flujo real de la app)

```text
frontend/app/[locale]/page.tsx (Home)
  → components/Projects.tsx (client, useEffect)
      query Pinned: pinnedRepos(username: "Angelrmatoz")
        { name description url stargazerCount primaryLanguage { name } homepageUrl }
      → POST NEXT_PUBLIC_API_URL (default http://localhost:3001)
        fallback NEXT_PUBLIC_API_VERCEL_URL (solo si el host es localhost
        y la URL local apunta a localhost, y este falla)
  → backend resolvers/repo.ts → services/github.services.ts
      getPinnedRepos → POST https://api.github.com/graphql (Bearer GITHUB_TOKEN)
      user.pinnedItems(first: 6, types: REPOSITORY)
      mapea owner: node.owner.login → string (el schema declara owner: String)
```

Errores de red/GraphQL en `Projects` se muestran con `Alert` traducido (`Projects.unknown_error`).

### Schema GraphQL (backend)

- `Query.me(username: String!): User` → `getUserData` (`login, name, avatarUrl, bio, url`)
- `Query.pinnedRepos(username: String!): [Repository]` → `getPinnedRepos` (6 pinned)
- `Query.recentRepos(username: String!): [Repository]` → `getRecentRepos` (10, `CREATED_AT DESC`)
- Tipos: `User`, `Repository { name!, description, url!, stargazerCount, primaryLanguage: Language, homepageUrl, owner: String }`, `Language { name, color }`
- Definidos con `#graphql` + `extend type Query` por módulo; `typeDefs/index.ts` concatena `[root, repo, user]`.

Cambiar un campo exige tocar en cadena: query GitHub (`github.services.ts`) → `typeDefs` → `resolvers` → query del frontend. Mantener los 4 en sync.

## Backend: dos entry points obligatorios

1. `backend/src/index.ts` — local/Docker. `startStandaloneServer`, plugin de logging solo en dev, escucha en `0.0.0.0:PORT`.
2. `backend/api/index.ts` — Vercel. No usa integraciones Express/Next: crea `ApolloServer` con `introspection: true`, arranca lazy (`serverStarted`), ejecuta `server.executeHTTPGraphQLRequest`, CORS manual.

Todo cambio de comportamiento (CORS, contexto, plugins) debe aplicarse a ambos o justificar por qué solo a uno.

### CORS (solo verificado en `api/index.ts`)

Allowlist = `ALLOWED_ORIGIN` (coma-separado) + `https://studio.apollographql.com` + `http://localhost:3000` + `http://localhost:3001`. Sin `Origin` → `Access-Control-Allow-Origin: *`. `OPTIONS` → 200 inmediato.

### Variables de entorno

Backend (`backend/.env`, ver `.env.template`):

| Var | Uso | Default en código |
|---|---|---|
| `GITHUB_TOKEN` | Bearer ante GitHub GraphQL (solo lectura) | sin default |
| `GITHUB_USERNAME` | Único `username` que el proxy acepta (allowlist anti-abuso de cuota) | `Angelrmatoz` |
| `PORT` | puerto standalone | `9000` en `env.ts` — pero scripts/Docker/Vercel dev usan **3001**; fijarlo explícito |
| `ALLOWED_ORIGIN` | CORS, coma-separado | `http://localhost:3000` |

Frontend (`frontend/.env`, ver `.env.template`): `NEXT_PUBLIC_API_URL` (ej. `http://localhost:3001`), `NEXT_PUBLIC_API_VERCEL_URL` (fallback prod).

Nunca commitear `.env` ni tokens. `NEXT_PUBLIC_*` es pública: no poner secretos ahí.

Fuente de los `.env`: **Infisical** (workspace en los `.infisical.json` de raíz, `frontend/` y `backend/`; entorno `dev`; rutas `/backend` y `/frontend`). El login es interactivo y solo lo hace el desarrollador en su terminal (sesión ~10 días); un agente nunca pide la contraseña ni la recibe por chat. Descarga sin imprimir valores:

```bash
infisical secrets-manager secrets export --env dev --path /backend  --output-file backend/.env
infisical secrets-manager secrets export --env dev --path /frontend --output-file frontend/.env
```

En Infisical, `/frontend` hoy solo trae `NEXT_PUBLIC_API_URL` (la opcional `NEXT_PUBLIC_API_VERCEL_URL` no está creada).

## Frontend: reglas propias

- i18n obligatorio: locales `["en", "es"]`, `defaultLocale: "es"` (`i18n/routing.ts`). Ruta siempre `/:locale/...`; `app/page.tsx` solo redirige a `/es`. Locale inválido → `notFound()` en `[locale]/layout.tsx`.
- Todo texto visible pasa por `next-intl` (`useTranslations` en cliente, `getTranslations` en servidor). Clave nueva = clave en `messages/en.json` **y** `messages/es.json`. Sin strings hardcodeados nuevos en JSX (excepción: username de GitHub, URLs).
- `app/layout.tsx` raíz es passthrough vacío a propósito (requisito de Next con `[locale]`). No mover el `<html>` ahí.
- Componentes `components/ui/` son código vendorizado estilo Aceternity/shadcn: se pueden leer y adaptar, pero no asumir API upstream.
- `next.config.ts`: `output: "standalone"` (el script `start` ejecuta `.next/standalone/server.js`). `images.remotePatterns` solo permite `cdn.jsdelivr.net` — otra imagen remota exige añadir el host.
- Animaciones: importar desde `motion/react` (paquete `motion`), no `framer-motion`.
- Sin header por diseño (aprobado en OpenDesign): el layout no lleva NavBar ni menú móvil; la página abre en el hero terminal y el fondo es la cuadrícula OLED animada de `globals.css` (`body::before`, `grid-pan`). No reintroducir header/dock sin pedido expreso. Seguidor de cursor en `components/CursorFollower.tsx` (bloque terminal con lag que se expande sobre interactivos; desactivado con `prefers-reduced-motion` o puntero grueso).
- Bundler: **Turbopack por defecto** en dev y build (Next ≥16; sin flags `--webpack`/`--turbopack` en scripts). Verificado 2026-12-16 en Windows 11 + Docker Desktop: el watcher nativo no recibe eventos del bind mount (HMR roto), pero con `watchOptions.pollIntervalMs` (activado solo cuando `WATCHPACK_POLLING=true`, que fijan los compose dev) el cambio se aplica en ~2s. No quitar ese gate ni el env en compose dev. Ojo: correr `next build` dentro del contenedor dev con `NODE_ENV=development` rompe el prerender — el build real va por la imagen builder (sin ese env).
- **Browser support:** Baseline Widely Available, sin polyfills. Las mejoras progresivas (animaciones CSS con guardas `prefers-reduced-motion`) degradan sin romper; no añadir feature-detects salvo que una guía lo exija.
- Contenido del sitio (hero, experiencia, educación): vive en `messages/*.json` y debe reflejar el CV (`public/resume/*_2026.pdf`). Al actualizar experiencia: ambos idiomas, paridad de claves y orden cronológico inverso en `Experience.tsx`.
- `frontend/AGENTS.md` lo genera `next dev` automáticamente (reglas de agentes de Next 16); no editarlo a mano — la fuente de verdad es este archivo.

## Comandos

```bash
# Todo junto (raíz) — requiere backend/.env
docker compose --env-file frontend/.env up --build -d   # prod: frontend :3000, backend :3001
docker compose -f docker-compose.dev.yml up --build     # dev (bind mounts + hot reload)
docker compose down                                     # prod; -v borra volúmenes

# Backend (puerto 3001)
cd backend && pnpm install
pnpm run dev                       # standalone, nodemon + tsx, watch src
pnpm run dev:vercel                # simula serverless en :3001
pnpm run build                     # tsc → dist/
pnpm run type-check                # tsc --noEmit
pnpm test                          # jest (__tests__/resolvers.test.ts)

# Frontend (puerto 3000)
cd frontend && pnpm install
pnpm run dev                       # next dev -H 0.0.0.0 --port 3000 (Turbopack por defecto)
pnpm run build                     # next build (Turbopack por defecto)
pnpm run lint / lint:fix
pnpm run type-check
pnpm run test:e2e                  # playwright (frontend/e2e/)
```

Docker por subproyecto: `docker compose -f docker-compose.dev.yml up --build` dentro de `frontend/` o `backend/`.

Verificación mínima tras un cambio: `type-check` del subproyecto tocado + su test (`pnpm test` backend / `pnpm run test:e2e` frontend si toca UI/rutas). Sin test automatizado para el handler serverless: probar con `dev:vercel`. Playwright: la config fuerza `locale: es-ES` y puerto 3000 (el de `pnpm dev`); la primera vez hay que correr `pnpm exec playwright install chromium`.

## CI/CD y despliegue

- `.github/workflows/ci.yml`: en `push` y `pull_request` a `master`/`dev` corren en paralelo `backend` (type-check + Jest + build), `frontend` (lint + type-check + build) y `e2e` (Playwright Chromium con `--with-deps`; Node 20, pnpm 9.15.4 fijado, `--frozen-lockfile` y caché pnpm por lockfile). `deploy` (`needs: [backend, frontend, e2e]`, solo en push) publica en Vercel: `master` = producción, `dev` = preview. Si falla cualquier job, no hay deploy. El ruleset `master` de GitHub exige esos tres checks para mergear (PR requerido, sin aprobaciones); en push a `master` los jobs de test se saltan por condición `if` (ya pasaron en el PR) y solo corre deploy. En CI los e2e no tienen backend real: la sección de proyectos valida estructura/heading y el estado de error es el comportamiento esperado sin API.
- Secrets GitHub requeridos: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID_FRONTEND`, `VERCEL_PROJECT_ID_BACKEND`.
- `backend/vercel.json`: build `@vercel/node` sobre `api/index.ts`, rewrite `/(.*)` → `api/index.ts`.
- `frontend/vercel.json`: solo `devCommand` (`next dev --port $PORT`).
- `qodana_code_quality.yml` + `qodana.yaml`: análisis de calidad (Qodana/JetBrains).

## Convenciones de edición

- Backend ESM `NodeNext` (`"type": "module"`): los imports TS **llevan extensión `.js`** (`../src/graphql/typeDefs/index.js`) aunque el archivo sea `.ts`. Respetar patrón.
- TypeScript `strict: true` en ambos subproyectos. Evitar `any` nuevo salvo en frontières ya tipadas como `any` (resolvers, handler Vercel, datos GitHub).
- Cambios mínimos en el punto responsable: no crear capas/servicios nuevos para un solo uso; reutilizar `github.services.ts`, `lib/utils.ts` (`cn`), componentes `ui/` existentes.
- No renombrar rutas `/:locale`, ni quitar `proxy.ts`/plugin `next-intl` de `next.config.ts`, sin verificar build completo.
- Responder al usuario en su idioma (ES por defecto en este repo).

## Discrepancias conocidas (README vs código real)

Resueltas el 2026-12-15: los tres README se actualizaron contra `package.json` y la fuente (Next instalado **16.4.5** —latest en npm verificado **16.5.2** el 2026-12-16—, Apollo **`^5.4.0`** standalone + handler Vercel, **`motion/react`**, CORS por allowlist exacta sin auto-preview `.vercel.app`). Quedan como advertencias vigentes, porque son comportamiento del código y no solo de la documentación:

1. Puerto backend: `env.ts` default `9000`, pero README/scripts/Docker usan `3001`. Fijar `PORT` siempre en `.env`/Docker.
2. CORS en Vercel (`api/index.ts`) es allowlist exacta: las URL preview `.vercel.app` hay que añadirlas a `ALLOWED_ORIGIN` a mano.
3. `express@5` sigue en `backend/package.json` pero ningún entry lo importa: dependencia legacy sin uso.

Docker (misma fecha): Dockerfiles multi-stage con `--mount=type=cache` para pnpm (store fijado con `ENV npm_config_store_dir=/pnpm/store` en la imagen base: sin eso pnpm crea `.pnpm-store` dentro del bind mount y la carpeta aparece en el host), runtime mínimo no-root y `HEALTHCHECK` en producción; raíz `docker-compose.yml` = prod full-stack y `docker-compose.dev.yml` = dev full-stack (bind mounts), más variantes por carpeta (`backend|frontend/docker-compose(.dev).yml`, un servicio). En frontend, `NEXT_PUBLIC_*` son build args (build-time), no runtime: en el compose raíz prod llegan vía `--env-file frontend/.env`.
