import { config } from "dotenv"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const apiRoot = resolve(here, "..")
const repoRoot = resolve(apiRoot, "..")

config({
  path: [
    resolve(repoRoot, ".env.local"),
    resolve(repoRoot, ".env"),
    resolve(apiRoot, ".env.local"),
    resolve(apiRoot, ".env"),
  ],
  quiet: true,
})

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not set`)
  }
  return value
}

export function withVerifyFull(url: string): string {
  return url.replace("sslmode=require", "sslmode=verify-full")
}

export const env = {
  get databaseUrl() {
    return withVerifyFull(required("DATABASE_URL"))
  },
  get databaseUrlUnpooled() {
    return withVerifyFull(
      process.env.DATABASE_URL_UNPOOLED ?? required("DATABASE_URL"),
    )
  },
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL ?? "admin@lumbuang.test",
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD ?? "Admin123!",
  seedUserEmail: process.env.SEED_USER_EMAIL ?? "user@lumbuang.test",
  seedUserPassword: process.env.SEED_USER_PASSWORD ?? "User123!",
}
