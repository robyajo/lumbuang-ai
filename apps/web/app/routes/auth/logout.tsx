import { redirect } from "react-router"
import type { Route } from "./+types/logout"
import { logout } from "~/.server/auth"

export async function action({ request }: Route.ActionArgs) {
  const cookie = await logout(request)
  throw redirect("/", {
    headers: { "Set-Cookie": cookie },
  })
}

export async function loader() {
  throw redirect("/")
}
