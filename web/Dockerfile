FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS development-dependencies-env
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY web/package.json web/package.json
COPY api/package.json api/package.json
RUN pnpm install --frozen-lockfile --filter web...

FROM base AS production-dependencies-env
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY web/package.json web/package.json
COPY api/package.json api/package.json
RUN pnpm install --frozen-lockfile --prod --filter web...

FROM base AS build-env
COPY --from=development-dependencies-env /app /app
COPY web ./web
WORKDIR /app/web
RUN pnpm build

FROM node:24-alpine
RUN corepack enable
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY --from=production-dependencies-env /app/node_modules ./node_modules
COPY --from=production-dependencies-env /app/web/node_modules ./web/node_modules
COPY web/package.json ./web/package.json
COPY --from=build-env /app/web/build ./web/build
WORKDIR /app/web
CMD ["pnpm", "start"]
