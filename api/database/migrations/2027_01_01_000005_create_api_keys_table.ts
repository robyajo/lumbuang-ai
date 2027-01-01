import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const migration: Migration = {
  async up(db) {
    await db.execute(sql`
      CREATE TABLE api_keys (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        provider_id INTEGER NOT NULL REFERENCES providers(id),
        name VARCHAR(120) NOT NULL,
        encrypted_key TEXT NOT NULL,
        key_hint VARCHAR(16) NOT NULL,
        base_url VARCHAR(255),
        notes TEXT,
        last_checked_at TIMESTAMPTZ,
        last_check_status VARCHAR(20) NOT NULL DEFAULT 'unknown',
        last_check_message TEXT,
        detected_models JSONB NOT NULL DEFAULT '[]'::jsonb,
        detected_capabilities JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)
  },

  async down(db) {
    await db.execute(sql`DROP TABLE IF EXISTS api_keys`)
  },
}

export default migration
