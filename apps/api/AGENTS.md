# AGENTS.md

A [Hono](https://hono.dev) app running on Node.js. The Hono app is `src/app.ts` (default export); `src/index.ts` serves it with `@hono/node-server` on `API_PORT` (default 8000).

This package is part of the pnpm monorepo. Run commands from the repository root.

Database access uses Drizzle ORM with `pg`. App queries use the pooled `DATABASE_URL`. Migrations use the direct `DATABASE_URL_UNPOOLED`.

## Run

- `pnpm install` at the repository root
- `pnpm --filter api dev` starts the server with tsx in watch mode. It is for humans; do not start it to check your work.
- `pnpm --filter api build` compiles with tsc to `dist/`; `pnpm --filter api start` runs it.
- `pnpm db:migrate` runs Laravel-style migrations in `apps/api/database/migrations`.
- `pnpm db:seed` runs `DatabaseSeeder`.

## Hono CLI

Run `pnpm --filter api exec hono --help` first, and use the CLI instead of a dev server.
The app is not at the default path, so pass `src/app.ts` to every command: `pnpm --filter api exec hono routes src/app.ts`.

## Docs

Fetch https://hono.dev/llms.txt to find the page, then fetch it with the `Accept: text/markdown` header, for example `curl -H "Accept: text/markdown" https://hono.dev/docs/guides/best-practices`.
