import { Form, NavLink } from "react-router"
import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  LayersIcon,
  LogOutIcon,
  MessagesSquareIcon,
  ScanSearchIcon,
} from "lucide-react"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { BrandMark } from "~/components/site-header"
import { roleLabel } from "~/lib/roles"
import { cn } from "cn"

const NAV = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboardIcon, end: true },
  { to: "/admin/keys", label: "Kunci API", icon: KeyRoundIcon },
  { to: "/admin/chat", label: "Uji coba chat", icon: MessagesSquareIcon },
  { to: "/admin/providers", label: "Provider", icon: LayersIcon },
  { to: "/admin/capabilities", label: "Kemampuan", icon: ScanSearchIcon },
]

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string }
  children: React.ReactNode
}) {
  return (
    <div className="vault-shell flex min-h-svh">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <div className="px-5 py-6">
          <BrandMark />
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-col gap-3 border-t border-sidebar-border px-4 py-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">{user.name}</p>
              <Badge variant={user.role === "superadmin" ? "default" : "outline"}>
                {roleLabel(user.role)}
              </Badge>
            </div>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Form method="post" action="/auth/logout">
            <Button type="submit" variant="outline" className="w-full">
              <LogOutIcon data-icon="inline-start" />
              Keluar
            </Button>
          </Form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-4 py-3 md:hidden">
          <BrandMark />
          <Form method="post" action="/auth/logout">
            <Button type="submit" size="sm" variant="outline">
              Keluar
            </Button>
          </Form>
        </header>
        <div className="flex gap-2 overflow-x-auto border-b px-4 py-2 md:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-3 py-1 text-sm whitespace-nowrap",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  )
}
