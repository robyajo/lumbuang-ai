import { createHash, randomBytes } from "node:crypto"
import { env } from "./env"

const STATE_COOKIE = "lumbuang_oauth_state"
const VERIFIER_COOKIE = "lumbuang_oauth_verifier"
const TEN_MINUTES = 60 * 10

const ALLOWED_ORIGINS = new Set([
  "http://localhost:3000",
  "https://lumbuang.web.id",
  "https://www.lumbuang.web.id",
  "https://lumbuang-ai.vercel.app",
])

type GoogleTokenResponse = {
  access_token?: string
  error?: string
}

type GoogleProfile = {
  sub?: string
  email?: string
  email_verified?: boolean
  name?: string
}

function cookie(name: string, value: string, maxAge: number) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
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

function readCookie(request: Request, name: string) {
  const header = request.headers.get("Cookie") ?? ""
  const match = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}

export function googleConfigured() {
  return env.googleEnabled
}

export function googleRedirectUri(request: Request) {
  const origin = new URL(request.url).origin
  if (!ALLOWED_ORIGINS.has(origin)) {
    throw new Error("Alamat situs ini belum diizinkan untuk masuk Google.")
  }
  return `${origin}/api/auth/callback/google`
}

export function startGoogleLogin(request: Request) {
  if (!googleConfigured()) {
    throw new Error("Masuk dengan Google belum dikonfigurasi.")
  }

  const state = randomBytes(24).toString("hex")
  const verifier = randomBytes(32).toString("base64url")
  const challenge = createHash("sha256").update(verifier).digest("base64url")
  const redirectUri = googleRedirectUri(request)

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  url.searchParams.set("client_id", env.googleClientId)
  url.searchParams.set("redirect_uri", redirectUri)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", "openid email profile")
  url.searchParams.set("state", state)
  url.searchParams.set("code_challenge", challenge)
  url.searchParams.set("code_challenge_method", "S256")
  url.searchParams.set("prompt", "select_account")

  const headers = new Headers()
  headers.append("Set-Cookie", cookie(STATE_COOKIE, state, TEN_MINUTES))
  headers.append("Set-Cookie", cookie(VERIFIER_COOKIE, verifier, TEN_MINUTES))
  headers.set("Location", url.toString())

  return new Response(null, { status: 302, headers })
}

export function clearGoogleCookies() {
  return [cookie(STATE_COOKIE, "", 0), cookie(VERIFIER_COOKIE, "", 0)]
}

export async function finishGoogleLogin(request: Request) {
  const url = new URL(request.url)
  const error = url.searchParams.get("error")
  if (error) {
    return { error: "Masuk dengan Google dibatalkan." }
  }

  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const expectedState = readCookie(request, STATE_COOKIE)
  const verifier = readCookie(request, VERIFIER_COOKIE)

  if (!code || !state || !expectedState || state !== expectedState || !verifier) {
    return { error: "Sesi masuk Google tidak valid. Coba lagi." }
  }

  const redirectUri = googleRedirectUri(request)
  const body = new URLSearchParams({
    client_id: env.googleClientId,
    client_secret: env.googleClientSecret,
    code,
    code_verifier: verifier,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  })

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  const tokens = (await tokenResponse.json()) as GoogleTokenResponse
  if (!tokenResponse.ok || !tokens.access_token) {
    return { error: "Google menolak permintaan masuk. Coba lagi." }
  }

  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  })
  const profile = (await profileResponse.json()) as GoogleProfile
  if (!profileResponse.ok || !profile.sub || !profile.email) {
    return { error: "Profil Google tidak lengkap." }
  }

  return {
    profile: {
      googleId: profile.sub,
      email: profile.email,
      name: profile.name ?? "",
      emailVerified: Boolean(profile.email_verified),
    },
  }
}
