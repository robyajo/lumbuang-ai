import { eq } from "drizzle-orm"
import type { Seeder } from "../types.js"
import { env } from "../../src/env.js"
import { roles, users } from "../../src/db/schema.js"
import { hashPassword } from "../../src/lib/password.js"

const seeder: Seeder = {
  async run(db) {
    const roleRows = await db.select().from(roles)
    const adminRole = roleRows.find((role) => role.name === "admin")
    const userRole = roleRows.find((role) => role.name === "user")

    if (!adminRole || !userRole) {
      throw new Error("Roles admin and user must be seeded first")
    }

    const seedUsers = [
      {
        name: "Admin",
        email: env.seedAdminEmail,
        password: await hashPassword(env.seedAdminPassword),
        roleId: adminRole.id,
      },
      {
        name: "User",
        email: env.seedUserEmail,
        password: await hashPassword(env.seedUserPassword),
        roleId: userRole.id,
      },
    ]

    for (const seedUser of seedUsers) {
      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, seedUser.email))
        .limit(1)

      if (existing.length > 0) {
        await db
          .update(users)
          .set({
            name: seedUser.name,
            password: seedUser.password,
            roleId: seedUser.roleId,
            updatedAt: new Date(),
          })
          .where(eq(users.email, seedUser.email))
        continue
      }

      await db.insert(users).values(seedUser)
    }
  },
}

export default seeder
