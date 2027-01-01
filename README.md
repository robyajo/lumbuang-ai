# lumbuang-ai

Monorepo pnpm untuk web dan API.

```
.
├── api/    Hono API + Drizzle
└── web/    React Router
```

## Requirements

- Node.js 24+
- pnpm 12+

## Install

```bash
pnpm install
```

Salin `.env.example` ke `.env`, atau tarik env Neon:

```bash
neon env pull
```

## Database

Migrasi memakai gaya Laravel: file timestamp, `up`/`down`, tabel `migrations`, dan batch.

```bash
pnpm db:migrate
pnpm db:seed
pnpm db:migrate:status
pnpm db:migrate:rollback
```

Seeder membuat role `admin` dan `user`, plus akun:

- `admin@lumbuang.test`
- `user@lumbuang.test`

Password default ada di `.env.example`.

## Develop

```bash
pnpm dev
```

- Web: `pnpm dev:web` → http://localhost:5173
- API: `pnpm dev:api` → http://localhost:3000

## Build

```bash
pnpm build
pnpm start
```

Perintah lain dijalankan dari root dengan filter, misalnya:

```bash
pnpm --filter api build
pnpm --filter web typecheck
```
