import { reactRouter } from "@react-router/dev/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

const webPort = Number(process.env.WEB_PORT ?? 3000)

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), reactRouter()],
  server: {
    port: Number.isInteger(webPort) && webPort > 0 ? webPort : 3000,
    strictPort: true,
  },
  preview: {
    port: Number.isInteger(webPort) && webPort > 0 ? webPort : 3000,
    strictPort: true,
  },
})
