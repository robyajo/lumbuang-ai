import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const SUPERADMIN_EMAIL = "robyfull.dev@gmail.com"
const MEMBER_EMAIL = "pasak.dev@gmail.com"

const migration: Migration = {
  async up(db) {
    await db.execute(sql`
      INSERT INTO roles (name)
      VALUES ('superadmin')
      ON CONFLICT (name) DO NOTHING
    `)

    await db.execute(sql`
      INSERT INTO users (name, email, password, role_id, email_verified_at)
      SELECT 'Superadmin', ${SUPERADMIN_EMAIL}, NULL, roles.id, NOW()
      FROM roles
      WHERE roles.name = 'superadmin'
      ON CONFLICT (email) DO UPDATE
      SET role_id = EXCLUDED.role_id,
          updated_at = NOW()
    `)

    await db.execute(sql`
      INSERT INTO users (name, email, password, role_id, email_verified_at)
      SELECT 'Pengguna', ${MEMBER_EMAIL}, NULL, roles.id, NOW()
      FROM roles
      WHERE roles.name = 'user'
      ON CONFLICT (email) DO UPDATE
      SET role_id = EXCLUDED.role_id,
          updated_at = NOW()
    `)
  },

  async down(db) {
    await db.execute(sql`
      UPDATE users
      SET role_id = (SELECT id FROM roles WHERE name = 'user'),
          updated_at = NOW()
      WHERE email IN (${SUPERADMIN_EMAIL}, ${MEMBER_EMAIL})
    `)
  },
}

export default migration
