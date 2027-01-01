import type { NodePgDatabase } from "drizzle-orm/node-postgres"
import type * as schema from "../src/db/schema.js"

export type Database = NodePgDatabase<typeof schema>

export type Migration = {
  up: (db: Database) => Promise<void>
  down: (db: Database) => Promise<void>
}

export type Seeder = {
  run: (db: Database) => Promise<void>
}
