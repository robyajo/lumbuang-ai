import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"
import { resolve } from "node:path"

config({
  path: [
    resolve("../..", ".env.local"),
    resolve("../..", ".env"),
    resolve("..", ".env.local"),
    resolve("..", ".env"),
    ".env.local",
    ".env",
  ],
  quiet: true,
})

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL

if (!url) {
  throw new Error("DATABASE_URL_UNPOOLED or DATABASE_URL is not set")
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: url.replace("sslmode=require", "sslmode=verify-full"),
  },
})
