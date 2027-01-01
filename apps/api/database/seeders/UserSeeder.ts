import { eq } from "drizzle-orm"
import type { Seeder } from "../types.js"
import { env } from "../../src/env.js"
import { roles, users } from "../../src/db/schema.js"
import { hashPassword } from "../../src/lib/password.js"

const seeder: Seeder = {
  async run(db) {
    const roleRows = await db.select().from(roles)
    const superadminRole = roleRows.find((role) => role.name === "superadmin")
    const adminRole = roleRows.find((role) => role.name === "admin")
    const userRole = roleRows.find((role) => role.name === "user")

    if (!superadminRole || !adminRole || !userRole) {
      throw new Error("Roles superadmin, admin, and user must be seeded first")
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

    const ownerAccounts = [
      {
        name: "Superadmin",
        email: (process.env.SUPERADMIN_EMAIL ?? "robyfull.dev@gmail.com").trim().toLowerCase(),
        roleId: superadminRole.id,
      },
      {
        name: "Pengguna",
        email: (process.env.MEMBER_EMAIL ?? "pasak.dev@gmail.com").trim().toLowerCase(),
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

    for (const owner of ownerAccounts) {
      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, owner.email))
        .limit(1)

      if (existing.length > 0) {
        await db
          .update(users)
          .set({
            roleId: owner.roleId,
            updatedAt: new Date(),
          })
          .where(eq(users.email, owner.email))
        continue
      }

      await db.insert(users).values({
        name: owner.name,
        email: owner.email,
        password: null,
        roleId: owner.roleId,
        emailVerifiedAt: new Date(),
      })
    }
  },
}

export default seeder
