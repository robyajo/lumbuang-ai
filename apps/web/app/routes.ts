import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes"

export default [
  index("routes/public/home.tsx"),
  route("public", "routes/public/home.tsx", { id: "public-home" }),
  ...prefix("auth", [
    route("login", "routes/auth/login.tsx"),
    route("register", "routes/auth/register.tsx"),
    route("logout", "routes/auth/logout.tsx"),
    route("google", "routes/auth/google.tsx"),
  ]),
  route("api/auth/callback/google", "routes/auth/google-callback.tsx"),
  route("admin/chat/:id/stream", "routes/admin/chat-stream.tsx"),
  layout("routes/admin/layout.tsx", [
    ...prefix("admin", [
      index("routes/admin/dashboard.tsx"),
      route("keys", "routes/admin/keys.tsx"),
      route("keys/new", "routes/admin/keys-new.tsx"),
      route("keys/:id", "routes/admin/key-detail.tsx"),
      route("chat/:id?", "routes/admin/chat.tsx"),
      route("providers", "routes/admin/providers.tsx"),
      route("capabilities", "routes/admin/capabilities.tsx"),
    ]),
  ]),
] satisfies RouteConfig
