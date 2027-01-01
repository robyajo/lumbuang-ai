import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const migration: Migration = {
  async up(db) {
    await db.execute(sql`
      CREATE TABLE providers (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(80) NOT NULL,
        name VARCHAR(120) NOT NULL,
        website VARCHAR(255),
        docs_url VARCHAR(255),
        auth_style VARCHAR(40) NOT NULL DEFAULT 'bearer',
        default_base_url VARCHAR(255),
        models_path VARCHAR(255) DEFAULT '/models',
        is_custom BOOLEAN NOT NULL DEFAULT FALSE,
        capabilities JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT providers_slug_unique UNIQUE (slug)
      )
    `)
  },

  async down(db) {
    await db.execute(sql`DROP TABLE IF EXISTS providers`)
  },
}

export default migration
