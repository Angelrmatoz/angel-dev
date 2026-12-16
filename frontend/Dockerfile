# syntax=docker/dockerfile:1

# Stage 1: Base — pnpm vía Corepack (versión fijada por packageManager en package.json)
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# Store de pnpm en el volumen /pnpm, nunca en el bind mount (/app/.pnpm-store en el host)
ENV npm_config_store_dir=/pnpm/store
RUN corepack enable
WORKDIR /app

# Stage 2: Dependencias
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Stage 3: Desarrollo (solo docker-compose.dev.yml / raíz — la fuente se monta por volumen)
FROM base AS dev
ENV NODE_ENV=development
COPY package.json pnpm-lock.yaml ./
EXPOSE 3000
# El comando lo sobrescribe compose; install al arranque sincroniza el volumen con el lockfile
CMD ["sh", "-c", "pnpm install --frozen-lockfile && pnpm run dev"]

# Stage 4: Builder (output standalone de Next.js)
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* se inlinean en el bundle durante el build, no en runtime:
# fijarlas como build args (ver docker-compose.yml), nunca como secretos.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_API_VERCEL_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_VERCEL_URL=$NEXT_PUBLIC_API_VERCEL_URL
RUN pnpm run build

# Stage 5: Runner — imagen runtime mínima, usuario node integrado de la imagen oficial
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
COPY --from=builder --chown=node:node /app/public ./public
RUN mkdir -p .next && chown node:node .next
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
