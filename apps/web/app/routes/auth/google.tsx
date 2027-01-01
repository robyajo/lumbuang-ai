import { redirect } from "react-router"
import type { Route } from "./+types/google"
import { getUser } from "~/.server/auth"
import { startGoogleLogin } from "~/.server/google-oauth"

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) {
    throw redirect("/admin")
  }

  try {
    return startGoogleLogin(request)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Masuk dengan Google gagal."
    throw redirect(`/auth/login?error=${encodeURIComponent(message)}`)
  }
}
