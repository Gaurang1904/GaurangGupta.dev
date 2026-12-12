import { defineConfig, loadEnv, type Plugin } from "vite"
import react from "@vitejs/plugin-react"

/*
  Dev only: run the Netlify voice-token function inside `npm run dev`, so local calls need no
  `netlify dev` (which downloads Deno for Edge Functions and holds requests until that finishes).
  Production is untouched: Netlify serves netlify/functions/voice-token.ts at the same path.
  ponytail: one hard-coded route; map netlify/functions/* generically if more functions appear.
*/
function voiceTokenDev(): Plugin {
  return {
    name: "voice-token-dev",
    apply: "serve",
    configureServer(server) {
      // LIVEKIT_* from the repo-root .env; NETLIFY_DEV lets the function accept localhost origins
      Object.assign(process.env, loadEnv("development", process.cwd(), "LIVEKIT_"), { NETLIFY_DEV: "true" })
      // first load of livekit-server-sdk takes ~15 s; do it at startup, not on the first call
      server.httpServer?.once("listening", () => { server.ssrLoadModule("/netlify/functions/voice-token.ts").catch(() => {}) })
      server.middlewares.use("/api/voice-token", async (req, res) => {
        try {
          const { default: handler } = await server.ssrLoadModule("/netlify/functions/voice-token.ts")
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v)
          const out: Response = await handler(
            new Request(`http://${req.headers.host}${req.originalUrl ?? req.url}`, { method: req.method, headers }),
          )
          res.statusCode = out.status
          out.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await out.arrayBuffer()))
        } catch (e) {
          server.config.logger.error(`[voice-token] ${e instanceof Error ? e.stack : e}`)
          res.statusCode = 500
          res.end("voice-token dev handler failed")
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), voiceTokenDev()],
  server: {
    watch: {
      // Don't watch PDFs in public/ — Windows locks open PDFs (EBUSY) and
      // crashes the dev-server file watcher. They don't need HMR anyway.
      ignored: ["**/public/**/*.pdf"],
    },
  },
})
