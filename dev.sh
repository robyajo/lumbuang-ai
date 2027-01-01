#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "File .env belum ada. Salin .env.example ke .env lalu isi DATABASE_URL dan VAULT_ENCRYPTION_KEY."
  exit 1
fi

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm tidak ditemukan. Instal pnpm 12+ lalu jalankan ulang."
  exit 1
fi

echo "→ Migrasi database"
pnpm db:migrate

echo "→ Menjalankan API di http://localhost:3000 dan web di http://localhost:5173"

cleanup() {
  trap - EXIT INT TERM
  local pids
  pids="$(jobs -p || true)"
  if [[ -n "${pids}" ]]; then
    kill ${pids} 2>/dev/null || true
    wait ${pids} 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

pnpm --filter api dev &
pnpm --filter web dev &

wait
