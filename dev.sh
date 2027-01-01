#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "File .env belum ada. Salin .env.example ke .env lalu isi DATABASE_URL dan VAULT_ENCRYPTION_KEY."
  exit 1
fi

eval "$(
  python3 - <<'PY'
from pathlib import Path
keys = {"API_PORT", "WEB_PORT", "API_URL", "WEB_URL"}
for raw in Path(".env").read_text().splitlines():
    line = raw.strip()
    if not line or line.startswith("#") or "=" not in line:
        continue
    key, value = line.split("=", 1)
    key = key.strip()
    if key not in keys:
        continue
    value = value.strip().strip('"').strip("'")
    print(f'export {key}={value!r}')
PY
)"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm tidak ditemukan. Instal pnpm 12+ lalu jalankan ulang."
  exit 1
fi

echo "→ Migrasi database"
pnpm db:migrate

API_PORT="${API_PORT:-8000}"
WEB_PORT="${WEB_PORT:-3000}"
export API_PORT WEB_PORT
export API_URL="${API_URL:-http://localhost:${API_PORT}}"
export WEB_URL="${WEB_URL:-http://localhost:${WEB_PORT}}"

echo "→ Menjalankan API di ${API_URL} dan web di ${WEB_URL}"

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
