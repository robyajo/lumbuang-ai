import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const migration: Migration = {
  async up(db) {
    await db.execute(sql`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        role_id INTEGER NOT NULL REFERENCES roles(id),
        email_verified_at TIMESTAMPTZ,
        remember_token VARCHAR(100),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT users_email_unique UNIQUE (email)
      )
    `)
  },

  async down(db) {
    await db.execute(sql`DROP TABLE IF EXISTS users`)
  },
}

export default migration
