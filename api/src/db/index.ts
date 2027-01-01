import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { env } from "../env.js"
import * as schema from "./schema.js"

export function createPool(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 5,
  })

  pool.on("error", (error) => {
    console.error("Postgres pool error:", error.message)
  })

  return pool
}

export const pool = createPool(env.databaseUrl)
export const db = drizzle(pool, { schema })
