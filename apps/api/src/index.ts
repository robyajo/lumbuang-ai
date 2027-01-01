import { env } from "./env.js"
import { serve } from "@hono/node-server"
import app from "./app.js"

if (process.env.VERCEL !== "1") {
  serve({
    fetch: app.fetch,
    port: env.apiPort,
  }, (info) => {
    console.log(`Server is running on http://localhost:${info.port}`)
  })
}

export default app
