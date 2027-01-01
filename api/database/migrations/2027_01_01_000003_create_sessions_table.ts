import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const migration: Migration = {
  async up(db) {
    await db.execute(sql`
      CREATE TABLE sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(128) NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT sessions_token_hash_unique UNIQUE (token_hash)
      )
    `)
  },

  async down(db) {
    await db.execute(sql`DROP TABLE IF EXISTS sessions`)
  },
}

export default migration
