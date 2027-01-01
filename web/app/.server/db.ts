import { attachDatabasePool } from "@vercel/functions"
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { env } from "./env"
import * as schema from "./schema"

const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 5,
})

pool.on("error", (error) => {
  console.error("Postgres pool error:", error.message)
})

if (process.env.VERCEL) {
  attachDatabasePool(pool)
}

export const db = drizzle(pool, { schema })
