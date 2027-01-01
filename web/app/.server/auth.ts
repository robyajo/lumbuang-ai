import { randomBytes } from "node:crypto"
import { and, eq, gt } from "drizzle-orm"
import { redirect } from "react-router"
import { db } from "./db"
import { hashToken } from "./crypto"
import { verifyPassword } from "./password"
import { roles, sessions, users } from "./schema"

const COOKIE = "lumbuang_session"
const WEEK = 60 * 60 * 24 * 7

export type AuthUser = {
  id: number
  name: string
  email: string
  role: string
}

function cookieHeader(token: string, maxAge: number) {
  const parts = [
    `${COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ]
  if (process.env.NODE_ENV === "production") {
    parts.push("Secure")
  }
  return parts.join("; ")
}

export async function login(email: string, password: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      password: users.password,
      role: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(eq(users.email, email.toLowerCase()))
    .limit(1)

  if (!user || !(await verifyPassword(password, user.password))) {
    return null
  }

  const token = randomBytes(32).toString("hex")
  await db.insert(sessions).values({
    userId: user.id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + WEEK * 1000),
  })

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    cookie: cookieHeader(token, WEEK),
  }
}

export async function logout(request: Request) {
  const token = readCookie(request)
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)))
  }
  return cookieHeader("", 0)
}

export async function getUser(request: Request): Promise<AuthUser | null> {
  const token = readCookie(request)
  if (!token) {
    return null
  }

  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: roles.name,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1)

  return row ?? null
}

export async function requireUser(request: Request) {
  const user = await getUser(request)
  if (!user) {
    throw redirect("/auth/login")
  }
  return user
}

export async function requireAdmin(request: Request) {
  const user = await requireUser(request)
  if (user.role !== "admin") {
    throw redirect("/admin")
  }
  return user
}

function readCookie(request: Request) {
  const header = request.headers.get("Cookie") ?? ""
  const match = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`))
  return match ? decodeURIComponent(match.slice(COOKIE.length + 1)) : null
}
