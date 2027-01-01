import { redirect } from "react-router"
import type { Route } from "./+types/google-callback"
import { loginWithGoogle } from "~/.server/auth"
import { clearGoogleCookies, finishGoogleLogin } from "~/.server/google-oauth"

function fail(message: string): never {
  const headers = new Headers()
  for (const cookie of clearGoogleCookies()) {
    headers.append("Set-Cookie", cookie)
  }
  throw redirect(`/auth/login?error=${encodeURIComponent(message)}`, { headers })
}

export async function loader({ request }: Route.LoaderArgs) {
  const finished = await finishGoogleLogin(request)
  if ("error" in finished && finished.error) {
    fail(finished.error)
  }
  if (!("profile" in finished) || !finished.profile) {
    fail("Masuk dengan Google gagal.")
  }

  const result = await loginWithGoogle(finished.profile)
  if ("error" in result) {
    fail(result.error)
  }

  const headers = new Headers()
  headers.append("Set-Cookie", result.cookie)
  for (const cookie of clearGoogleCookies()) {
    headers.append("Set-Cookie", cookie)
  }

  throw redirect("/admin", { headers })
}
