# lumbuang-ai

Vault pribadi untuk menyimpan API key AI, mengecek kemampuan provider, dan mengambil kunci lagi kemudian.

Versi saat ini ada di `VERSION`. Riwayat perubahan ada di `CHANGELOG.md`. Arah tampilan ada di `DESIGN.md`.

```
.
└── apps/
    ├── api/    Hono API + migrasi Laravel-style
    └── web/    React Router vault (public, auth, admin)
```

## Requirements

- Node.js 24+
- pnpm 12+

## Install

```bash
pnpm install
```

Salin `.env.example` ke `.env`, atau tarik env Neon. Isi juga `VAULT_ENCRYPTION_KEY`.

## Database

```bash
pnpm db:migrate
pnpm db:seed
```

Akun seed:

- `admin@lumbuang.test`
- `user@lumbuang.test`

Password default ada di `.env.example`.

## Develop

```bash
./dev.sh
```

Skrip ini menjalankan migrasi database, lalu menyalakan API di `http://localhost:8000` dan web di `http://localhost:3000`.

Domain produksi:

- web: `https://lumbuang.web.id`
- API: `https://api.lumbuang.web.id` (masih menunggu DNS)

- `/` halaman publik
- `/auth/login` masuk
- `/auth/register` daftar
- `/admin` vault

## Test

```bash
pnpm test
```

## Build

```bash
pnpm build
```
