import { config } from "dotenv"
import { resolve } from "node:path"

config({
  path: [
    resolve(process.cwd(), ".env.local"),
    resolve(process.cwd(), ".env"),
    resolve(process.cwd(), "..", ".env.local"),
    resolve(process.cwd(), "..", ".env"),
    resolve(process.cwd(), "../..", ".env.local"),
    resolve(process.cwd(), "../..", ".env"),
  ],
  quiet: true,
})

function required(name: string) {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not set`)
  }
  return value
}

export function withVerifyFull(url: string) {
  return url.replace("sslmode=require", "sslmode=verify-full")
}

function stripSlash(url: string) {
  return url.replace(/\/$/, "")
}

export const env = {
  get databaseUrl() {
    return withVerifyFull(required("DATABASE_URL"))
  },
  get vaultKey() {
    return required("VAULT_ENCRYPTION_KEY")
  },
  get sessionSecret() {
    return process.env.SESSION_SECRET ?? required("VAULT_ENCRYPTION_KEY")
  },
  get apiUrl() {
    return stripSlash(process.env.API_URL ?? "http://localhost:8000")
  },
  get webUrl() {
    return stripSlash(process.env.WEB_URL ?? "http://localhost:3000")
  },
  get googleClientId() {
    return process.env.GOOGLE_CLIENT_ID ?? ""
  },
  get googleClientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET ?? ""
  },
  get googleEnabled() {
    return Boolean(this.googleClientId && this.googleClientSecret)
  },
}
