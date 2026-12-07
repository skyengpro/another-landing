FROM node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS base

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

# Some Next.js dependencies expect glibc-compatible interfaces on Alpine.
RUN apk add --no-cache libc6-compat

# The downloads client is generated from `schema/public.cstack` by `@cratestack/cli`, whose prebuilt binary is for glibc, not for
# Alpine's musl. So the client is generated on Debian, in a stage of its own, and only its TypeScript source goes on.
# The binary needs glibc 2.39 or newer: bookworm has 2.36, trixie (Debian 13) has 2.41.
FROM node:26.14.0-trixie-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389 AS generate

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci
COPY schema ./schema
RUN npm run generate

FROM base AS dependencies

COPY package.json package-lock.json ./
# No install scripts here: the CLI's binary is fetched by its install script, and it is not needed on Alpine.
RUN npm ci --ignore-scripts

FROM base AS builder

COPY --from=dependencies /app/node_modules ./node_modules
COPY . ./
COPY --from=generate /app/generated ./generated
RUN npm run build

FROM node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS runtime

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=8080
WORKDIR /app

RUN addgroup --system --gid 1001 nextjs \
    && adduser --system --uid 1001 --ingroup nextjs nextjs

COPY --from=builder --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nextjs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nextjs /app/public ./public

USER nextjs
EXPOSE 8080

CMD ["node", "server.js"]
