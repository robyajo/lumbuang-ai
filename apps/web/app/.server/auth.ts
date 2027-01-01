import { randomBytes } from "node:crypto"
import { and, eq, gt } from "drizzle-orm"
import { redirect } from "react-router"
import { db } from "./db"
import { hashToken } from "./crypto"
import { hashPassword, verifyPassword } from "./password"
import { roles, sessions, users } from "./schema"
import { isPrivilegedRole } from "~/lib/roles"
import { roleNameForEmail } from "./roles"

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

async function createSession(user: AuthUser) {
  const token = randomBytes(32).toString("hex")
  await db.insert(sessions).values({
    userId: user.id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + WEEK * 1000),
  })

  return {
    user,
    cookie: cookieHeader(token, WEEK),
  }
}

async function findUserByEmail(email: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      password: users.password,
      googleId: users.googleId,
      role: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(eq(users.email, email.toLowerCase()))
    .limit(1)

  return user ?? null
}

export async function login(email: string, password: string) {
  const user = await findUserByEmail(email)

  if (!user?.password || !(await verifyPassword(password, user.password))) {
    return null
  }

  return createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
}

export async function register(name: string, email: string, password: string) {
  const trimmedName = name.trim()
  const normalizedEmail = email.trim().toLowerCase()

  if (trimmedName.length < 2) {
    return { error: "Nama minimal 2 karakter." }
  }
  if (!normalizedEmail.includes("@")) {
    return { error: "Email tidak valid." }
  }
  if (password.length < 8) {
    return { error: "Kata sandi minimal 8 karakter." }
  }

  const assignedRole = await findRoleByName(roleNameForEmail(normalizedEmail))
  if (!assignedRole) {
    return { error: "Pendaftaran belum bisa diproses." }
  }

  const existing = await findUserByEmail(normalizedEmail)
  if (existing?.password) {
    return { error: "Email ini sudah terdaftar. Silakan masuk." }
  }

  if (existing) {
    await db
      .update(users)
      .set({
        name: trimmedName,
        password: await hashPassword(password),
        roleId: assignedRole.id,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing.id))

    return createSession({
      id: existing.id,
      name: trimmedName,
      email: existing.email,
      role: assignedRole.name,
    })
  }

  const [created] = await db
    .insert(users)
    .values({
      name: trimmedName,
      email: normalizedEmail,
      password: await hashPassword(password),
      roleId: assignedRole.id,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
    })

  if (!created) {
    return { error: "Pendaftaran gagal. Coba lagi." }
  }

  return createSession({
    id: created.id,
    name: created.name,
    email: created.email,
    role: assignedRole.name,
  })
}

export async function loginWithGoogle(profile: {
  googleId: string
  email: string
  name: string
  emailVerified: boolean
}) {
  if (!profile.emailVerified) {
    return { error: "Email Google belum terverifikasi." }
  }

  const email = profile.email.trim().toLowerCase()
  const name = profile.name.trim() || email.split("@")[0] || "Pengguna"

  const [byGoogle] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(eq(users.googleId, profile.googleId))
    .limit(1)

  if (byGoogle) {
    const assignedRole = await findRoleByName(roleNameForEmail(byGoogle.email))
    if (assignedRole && assignedRole.name !== byGoogle.role) {
      await db
        .update(users)
        .set({ roleId: assignedRole.id, updatedAt: new Date() })
        .where(eq(users.id, byGoogle.id))
      return createSession({ ...byGoogle, role: assignedRole.name })
    }
    return createSession(byGoogle)
  }

  const assignedRole = await findRoleByName(roleNameForEmail(email))
  if (!assignedRole) {
    return { error: "Pendaftaran Google belum bisa diproses." }
  }

  const existing = await findUserByEmail(email)
  if (existing) {
    await db
      .update(users)
      .set({
        googleId: profile.googleId,
        roleId: assignedRole.id,
        emailVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing.id))

    return createSession({
      id: existing.id,
      name: existing.name,
      email: existing.email,
      role: assignedRole.name,
    })
  }

  const [created] = await db
    .insert(users)
    .values({
      name,
      email,
      password: null,
      googleId: profile.googleId,
      roleId: assignedRole.id,
      emailVerifiedAt: new Date(),
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
    })

  if (!created) {
    return { error: "Pendaftaran Google gagal. Coba lagi." }
  }

  return createSession({
    id: created.id,
    name: created.name,
    email: created.email,
    role: assignedRole.name,
  })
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
  if (!isPrivilegedRole(user.role)) {
    throw redirect("/admin")
  }
  return user
}

async function findRoleByName(name: string) {
  const [role] = await db
    .select({ id: roles.id, name: roles.name })
    .from(roles)
    .where(eq(roles.name, name))
    .limit(1)

  return role ?? null
}

function readCookie(request: Request) {
  const header = request.headers.get("Cookie") ?? ""
  const match = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`))
  return match ? decodeURIComponent(match.slice(COOKIE.length + 1)) : null
}
