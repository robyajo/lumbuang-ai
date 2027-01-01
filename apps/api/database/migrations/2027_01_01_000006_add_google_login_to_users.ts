import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const migration: Migration = {
  async up(db) {
    await db.execute(sql`ALTER TABLE users ALTER COLUMN password DROP NOT NULL`)
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255)`)
    await db.execute(sql`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'users_google_id_unique'
        ) THEN
          ALTER TABLE users ADD CONSTRAINT users_google_id_unique UNIQUE (google_id);
        END IF;
      END $$;
    `)
  },

  async down(db) {
    await db.execute(sql`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_google_id_unique`)
    await db.execute(sql`ALTER TABLE users DROP COLUMN IF EXISTS google_id`)
    await db.execute(sql`UPDATE users SET password = '' WHERE password IS NULL`)
    await db.execute(sql`ALTER TABLE users ALTER COLUMN password SET NOT NULL`)
  },
}

export default migration
