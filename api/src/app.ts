import { eq, sql } from "drizzle-orm"
import { Hono } from "hono"
import { db } from "./db/index.js"
import { roles, users } from "./db/schema.js"

const app = new Hono()

app.get("/", (c) => {
  return c.text("Hello Hono!")
})

app.get("/health", (c) => {
  return c.json({ ok: true })
})

app.get("/health/db", async (c) => {
  const result = await db.execute<{ version: string }>(sql`select version() as version`)
  return c.json({
    ok: true,
    version: result.rows[0]?.version ?? null,
  })
})

app.get("/users", async (c) => {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))

  return c.json({ users: rows })
})

export default app
