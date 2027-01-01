import { config } from "dotenv"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const apiRoot = resolve(here, "..")
const repoRoot = resolve(apiRoot, "../..")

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

function portNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function stripSlash(url: string) {
  return url.replace(/\/$/, "")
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
  get apiPort() {
    return portNumber(process.env.API_PORT ?? process.env.PORT, 8000)
  },
  get apiUrl() {
    return stripSlash(process.env.API_URL ?? `http://localhost:${this.apiPort}`)
  },
  get webUrl() {
    return stripSlash(process.env.WEB_URL ?? "http://localhost:3000")
  },
  get allowedOrigins() {
    return [
      this.webUrl,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://lumbuang.web.id",
      "https://www.lumbuang.web.id",
      "https://lumbuang-ai.vercel.app",
    ].filter((origin, index, list) => origin && list.indexOf(origin) === index)
  },
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL ?? "admin@lumbuang.test",
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD ?? "Admin123!",
  seedUserEmail: process.env.SEED_USER_EMAIL ?? "user@lumbuang.test",
  seedUserPassword: process.env.SEED_USER_PASSWORD ?? "User123!",
}
