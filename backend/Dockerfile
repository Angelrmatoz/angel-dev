# syntax=docker/dockerfile:1

# Stage 1: Base — pnpm vía Corepack (versión fijada por packageManager en package.json)
FROM node:20-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# Store de pnpm en el volumen /pnpm, nunca en el bind mount (/app/.pnpm-store en el host)
ENV npm_config_store_dir=/pnpm/store
RUN corepack enable
WORKDIR /app

# Stage 2: Desarrollo (solo docker-compose.dev.yml / raíz — la fuente se monta por volumen)
FROM base AS development
ENV NODE_ENV=development
COPY package.json pnpm-lock.yaml ./
EXPOSE 3001
# El comando lo sobrescribe compose; install al arranque sincroniza el volumen con el lockfile
CMD ["sh", "-c", "pnpm install --frozen-lockfile && pnpm run dev"]

# Stage 3: Dependencias completas (build)
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Stage 4: Build (tsc → dist/)
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm run build

# Stage 5: Dependencias de producción
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile

# Stage 6: Producción — imagen runtime mínima, sin pnpm ni fuentes
FROM node:20-slim AS production
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./
USER node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3001)+'/',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query:'{__typename}'})}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/src/index.js"]
