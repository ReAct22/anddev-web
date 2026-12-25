// Runs the Netlify edge function for /p/* behind Caddy, so WhatsApp and Facebook previews keep working on the VPS.
import { createServer } from "node:http"

globalThis.Netlify = { env: { get: (key) => process.env[key] } }
const { default: handler } = await import("../netlify/edge-functions/landing-meta.js")

const SHELL_URL = process.env.SHELL_URL || "http://web:8080"

createServer(async (req, res) => {
  if (req.url === "/healthz") return res.end("ok")
  try {
    // Only the path is taken from the request; the host is always the static site.
    const { pathname } = new URL(req.url, "http://localhost")
    const request = new Request(`http://localhost${pathname}`, { method: req.method === "HEAD" ? "GET" : req.method })
    const next = () => fetch(`${SHELL_URL}${pathname}`, { headers: { "X-Meta-Shell": "1", "Accept-Encoding": "identity" }, signal: AbortSignal.timeout(5000) })
    const response = await handler(request, { next })
    const headers = Object.fromEntries(response.headers)
    for (const name of ["connection", "keep-alive", "transfer-encoding", "content-encoding", "content-length"]) delete headers[name]
    const body = Buffer.from(await response.arrayBuffer())
    res.writeHead(response.status, { ...headers, "content-length": body.length })
    res.end(req.method === "HEAD" ? undefined : body)
  } catch (error) {
    console.error(error)
    res.writeHead(502, { "content-type": "text/plain" })
    res.end("Bad gateway")
  }
}).listen(8081)

for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => process.exit(0))
