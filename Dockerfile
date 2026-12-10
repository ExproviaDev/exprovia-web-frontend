# syntax=docker/dockerfile:1

# ---------- 1. Install dependencies ----------
FROM node:24-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- 2. Build the app ----------
FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are inlined into the client bundle at build time.
ARG NEXT_PUBLIC_USE_MOCK=true
ARG NEXT_PUBLIC_SITE_URL=https://exprovia.com
ENV NEXT_PUBLIC_USE_MOCK=$NEXT_PUBLIC_USE_MOCK \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_TELEMETRY_DISABLED=1

# Live content while pages are prerendered (same as the Vercel build did). Empty = mocks.
# These stay in the build stage; the runtime image gets its own values from the server.
ARG LIVE_CONTENT=
ARG BACKEND_API_URL=
ENV LIVE_CONTENT=$LIVE_CONTENT \
    BACKEND_API_URL=$BACKEND_API_URL

# The site key arrives as a BuildKit secret, so it is never written into an image layer:
#   docker build --secret id=site_api_key,env=SITE_API_KEY --build-arg LIVE_CONTENT=... .
RUN --mount=type=secret,id=site_api_key,env=SITE_API_KEY npm run build

# ---------- 3. Minimal runtime image ----------
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
