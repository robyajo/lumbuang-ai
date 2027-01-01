import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router"

import type { Route } from "./+types/root"
import "./app.css"
import { Toaster } from "./components/ui/sonner"
import { TooltipProvider } from "./components/ui/tooltip"
import { pageMeta, SITE_DESCRIPTION, SITE_NAME } from "./lib/seo"

export async function loader({ request }: Route.LoaderArgs) {
  const requestOrigin = new URL(request.url).origin
  const configured = process.env.WEB_URL?.replace(/\/$/, "")
  const origin =
    configured && !requestOrigin.includes("localhost") && !requestOrigin.includes("127.0.0.1")
      ? configured
      : requestOrigin
  return { origin }
}

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: "/",
    matches,
  })
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "any" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
]

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2a241c" />
        <meta name="color-scheme" content="dark" />
        <meta name="apple-mobile-web-app-title" content="Lumbuang" />
        <Meta />
        <Links />
      </head>
      <body>
        <TooltipProvider>
          {children}
          <Toaster theme="dark" />
        </TooltipProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Terjadi kesalahan"
  let details = "Halaman tidak dapat ditampilkan."
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error"
    details =
      error.status === 404
        ? "Halaman yang diminta tidak ditemukan."
        : error.statusText || details
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message
    stack = error.stack
  }

  return (
    <main className="container mx-auto flex flex-col gap-3 p-4 pt-16">
      <h1 className="text-2xl font-medium">{message}</h1>
      <p className="text-muted-foreground">{details}</p>
      {stack ? (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      ) : null}
    </main>
  )
}
