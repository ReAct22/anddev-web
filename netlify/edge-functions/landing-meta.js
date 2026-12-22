// Judul, deskripsi, dan gambar per landing page (/p/...) di HTML yang dikirim server.
// WhatsApp, Facebook, dan sejenisnya tidak menjalankan JavaScript, jadi tanpa ini pratinjau linknya
// selalu memakai judul umum AndDev. Bila API lambat atau gagal, HTML asli dikirim apa adanya.
import { gantiMeta, metaLanding } from "./lib/meta.js"

const API_URL = (globalThis.Netlify?.env.get("VITE_API_URL") || "https://api-anddev-production.up.railway.app/api/v1").replace(/\/$/, "")
const SITE_URL = (globalThis.Netlify?.env.get("VITE_SITE_URL") || "https://and-dev.my.id").replace(/\/$/, "")

export default async function handler(request, context) {
  const [, , ...sisa] = new URL(request.url).pathname.replace(/\/$/, "").split("/")
  const preview = sisa.length === 2 && sisa[0] === "preview"
  if (request.method !== "GET" || (!preview && sisa.length !== 1)) return context.next()

  const alamat = preview ? `landing-previews/${sisa[1]}` : `landing-pages/${sisa[0]}`
  const [res, api] = await Promise.all([
    context.next(),
    fetch(`${API_URL}/public/${alamat}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(3000) }).catch(() => null),
  ])
  if (!res.headers.get("content-type")?.includes("text/html")) return res

  const headers = new Headers(res.headers)
  headers.delete("content-length")
  headers.delete("etag")
  if (api?.status === 404) return new Response(await res.text(), { status: 404, headers })
  if (!api?.ok) return res

  const html = await res.text()
  try {
    const { data } = await api.json()
    return new Response(gantiMeta(html, metaLanding(data, { siteUrl: SITE_URL, preview })), { status: 200, headers })
  } catch {
    return new Response(html, { status: 200, headers })
  }
}

export const config = { path: "/p/*" }
