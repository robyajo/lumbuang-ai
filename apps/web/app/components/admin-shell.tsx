import { Form, NavLink } from "react-router"
import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  LayersIcon,
  LogOutIcon,
  ScanSearchIcon,
} from "lucide-react"
import { Button } from "~/components/ui/button"
import { cn } from "cn"

const NAV = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboardIcon, end: true },
  { to: "/admin/keys", label: "Kunci API", icon: KeyRoundIcon },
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
    <div className="flex min-h-svh bg-background">
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <div className="flex flex-col gap-1 px-5 py-6">
          <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">Lumbuang</p>
          <h1 className="text-lg font-medium">AI Vault</h1>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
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
        <div className="flex flex-col gap-3 border-t px-4 py-4">
          <div>
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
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
          <p className="font-medium">AI Vault</p>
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
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  )
}
