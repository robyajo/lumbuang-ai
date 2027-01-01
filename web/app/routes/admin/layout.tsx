import { Outlet } from "react-router"
import type { Route } from "./+types/layout"
import { AdminShell } from "~/components/admin-shell"
import { requireUser } from "~/.server/auth"

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request)
  return { user }
}

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  return (
    <AdminShell user={loaderData.user}>
      <Outlet />
    </AdminShell>
  )
}
