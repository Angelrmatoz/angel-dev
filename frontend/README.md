# Portfolio Frontend (Web App)

Esta es la aplicación cliente de mi portafolio profesional, construida con **Next.js 16** y diseñada para ofrecer una experiencia visual premium con animaciones fluidas y soporte para temas modernos.

## 🚀 Tecnologías

- **Next.js 16 (App Router)** & **React 19**.
- **Tailwind CSS v4**: Estilizado moderno y responsivo.
- **Motion** (`motion/react`) & componentes UI vendorizados en `components/ui/` (estilo shadcn/Aceternity): micro-interacciones y efectos visuales avanzados.
- **Lucide React** & **Tabler Icons**: Iconografía.
- **next-intl**: Internacionalización con rutas `/:locale` (`en` y `es`, idioma por defecto: `es`). Los textos viven en `messages/en.json` y `messages/es.json`.

## 🔌 Conexión Inteligente a la API

El componente `Projects` consulta el backend GraphQL (query `pinnedRepos`) con un sistema de conexión resiliente:

1. **Primera opción**: `NEXT_PUBLIC_API_URL` (en desarrollo local: `http://localhost:3001`).
2. **Fallback**: si la primera falla y está definida, `NEXT_PUBLIC_API_VERCEL_URL` (API de producción en Vercel).

Esto garantiza que la web siempre tenga datos, incluso si estás trabajando solo en el frontend localmente.

## ⚙️ Configuración de Entorno

Crea un archivo `.env` en `frontend/` (ver `.env.template`):

```env
# URL de la API local / principal
NEXT_PUBLIC_API_URL=http://localhost:3001
# URL de la API en Vercel (fallback)
NEXT_PUBLIC_API_VERCEL_URL=https://tu-api-backend.vercel.app
```

> Las variables `NEXT_PUBLIC_*` se inlinean en el bundle **durante el build**. En Docker de producción son *build args*; cambiarlas en runtime no tiene efecto (ver abajo).

> Fuente de `.env`: **Infisical** (entorno `dev`, ruta `/frontend`): `infisical secrets-manager secrets export --env dev --path /frontend --output-file .env`, tras `infisical login` en tu terminal. Hoy Infisical solo trae `NEXT_PUBLIC_API_URL`; `NEXT_PUBLIC_API_VERCEL_URL` es opcional.

## 💻 Desarrollo Local

1. **Instalar dependencias**: `pnpm install` (usa la versión de **pnpm v9.15.4** fijada vía `packageManager`, compatible con Node 20).
2. **Iniciar servidor**: `pnpm run dev` (Disponible en `http://localhost:3000`; la raíz `/` redirige a `/es`).
3. **Verificación**: `pnpm run type-check`, `pnpm run lint`, `pnpm run test:e2e` (Playwright, carpeta `e2e/`; la primera vez corre `pnpm exec playwright install chromium`). La config de Playwright fuerza locale `es-ES` y puerto 3000.

## 🐳 Docker

### Desarrollo (hot reload)

```bash
# Solo frontend en modo desarrollo, desde esta carpeta
docker compose -f docker-compose.dev.yml up --build

# Detener limpiando volúmenes
docker compose -f docker-compose.dev.yml down -v
```

También puedes levantar frontend + backend juntos desde la raíz del repo: `docker compose -f docker-compose.dev.yml up --build` en desarrollo, o `docker compose --env-file frontend/.env up --build -d` en producción.

Dev y build usan **Turbopack por defecto** (Next ≥16, sin flag). En Docker sobre Windows, el watcher nativo no recibe los cambios del volumen compartido: los compose dev fijan `WATCHPACK_POLLING=true`, que activa `watchOptions.pollIntervalMs` en `next.config.ts` para que el hot reload funcione.

Diseño actual (aprobado en OpenDesign): sin header, fondo de cuadrícula blanca animada sobre negro OLED, hero tipo terminal, y seguidor de cursor (`components/CursorFollower.tsx`).

### Producción (standalone)

```bash
# NEXT_PUBLIC_* deben estar definidas ANTES del build (shell o frontend/.env)
export NEXT_PUBLIC_API_URL=https://tu-api-backend.vercel.app
docker compose up --build -d
```

La imagen final (`runner`) copia solo el output `standalone` de Next.js (`output: "standalone"` en `next.config.ts`), corre como usuario no-root y incluye healthcheck.

## 🌍 Despliegue

Automatizado mediante **GitHub Actions** a Vercel (ver pipeline en el `README.md` raíz): `master` = producción, `dev` = preview, solo si el build de validación pasa.

---

Desarrollado por [Ángel Matos](https://github.com/Angelrmatoz)
