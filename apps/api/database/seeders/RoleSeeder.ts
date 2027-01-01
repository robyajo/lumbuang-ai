import type { Seeder } from "../types.js"
import { roles } from "../../src/db/schema.js"

const seeder: Seeder = {
  async run(db) {
    await db
      .insert(roles)
      .values([{ name: "superadmin" }, { name: "admin" }, { name: "user" }])
      .onConflictDoNothing({ target: roles.name })
  },
}

export default seeder
