// Jalan setelah `vite build`:
// 1. Membuat dist/<rute>/index.html dengan <title>, description, canonical, dan Open Graph khusus halaman itu
//    (crawler media sosial tidak menjalankan JavaScript, jadi meta harus ada di HTML statis).
// 2. Membuat dist/sitemap.xml dan mengisi URL sitemap di dist/robots.txt.
// 3. Mengganti __SITE_URL__ di structured data.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { loadEnv } from "vite"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const dist = join(root, "dist")
const env = loadEnv("production", root, "")
const SITE_URL = (env.VITE_SITE_URL || "https://and-dev.my.id").replace(/\/$/, "")
// Sama dengan pageUrl() di src/config/site.js: Netlify mengalihkan /layanan -> /layanan/ (301), jadi URL resmi berakhiran "/"
const pageUrl = (path = "/") => `${SITE_URL}${!path || path === "/" ? "/" : path.replace(/\/?$/, "/")}`
const NAME = "AndDev"
const TAGLINE = "Studio Game, Website & Sistem Informasi"

const readJson = async (p) => JSON.parse(await readFile(join(root, p), "utf8"))
const pages = await readJson("src/data/seo.json")
const API_URL = (env.VITE_API_URL || "").replace(/\/$/, "")

// Studi kasus dari API (hanya published). Gagal = build tetap jalan; halaman /proyek/:slug tetap bisa dibuka
// (dirender di browser), hanya tanpa meta/preview khusus & tidak masuk sitemap sampai build berikutnya.
async function fetchPortfolios() {
  if (!API_URL) return console.warn("⚠ VITE_API_URL kosong: studi kasus tidak di-prerender"), []
  try {
    const res = await fetch(`${API_URL}/public/portfolios?per_page=100`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20_000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()).data ?? []
  } catch (e) {
    console.warn(`⚠ Gagal mengambil portofolio dari API (${e.message}): studi kasus tidak di-prerender`)
    return []
  }
}
const projects = await fetchPortfolios()

// Sama dengan src/lib/image.js: gambar Cloudinary dipotong 1200x630 untuk Open Graph
const ogImageUrl = (url) => url?.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, "$1f_jpg,q_auto,w_1200,h_630,c_fill/")
const posts = (await readJson("src/data/posts.json")).filter((p) => p.published)

const isTodo = (s) => typeof s === "string" && s.startsWith("TODO:")
const esc = (s = "") => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const routes = [
  ...Object.entries(pages)
    .filter(([path]) => path !== "/blog" || posts.length)
    .map(([path, m]) => ({ path, title: m.title, fullTitle: m.fullTitle, description: m.description, priority: path === "/" ? "1.0" : "0.8" })),
  ...projects.map((p) => ({
    path: `/proyek/${p.slug}`,
    title: p.title,
    description: (!isTodo(p.summary) && p.summary) || p.headline || p.title,
    image: p.image_url ? ogImageUrl(p.image_url) : undefined,
    type: "article",
    priority: "0.7",
    lastmod: p.updated_at?.slice(0, 10),
  })),
  ...posts.map((p) => ({ path: `/blog/${p.slug}`, title: p.title, description: p.excerpt, type: "article", priority: "0.6", lastmod: p.date })),
]

function metaBlock(r) {
  const title = r.fullTitle || (r.title ? `${r.title} · ${NAME}` : `${NAME} - ${TAGLINE}`)
  const url = pageUrl(r.path)
  const image = r.image?.startsWith("http") ? r.image : `${SITE_URL}${r.image || "/og-image.png"}`
  return [
    `<title data-seo>${esc(title)}</title>`,
    `<meta data-seo name="description" content="${esc(r.description)}" />`,
    r.noindex ? `<meta data-seo name="robots" content="noindex" />` : `<link data-seo rel="canonical" href="${url}" />`,
    `<meta data-seo property="og:title" content="${esc(title)}" />`,
    `<meta data-seo property="og:description" content="${esc(r.description)}" />`,
    `<meta data-seo property="og:type" content="${r.type || "website"}" />`,
    ...(r.noindex ? [] : [`<meta data-seo property="og:url" content="${url}" />`]),
    `<meta data-seo property="og:image" content="${image}" />`,
    `<meta data-seo property="og:image:width" content="1200" />`,
    `<meta data-seo property="og:image:height" content="630" />`,
    `<meta data-seo property="og:locale" content="id_ID" />`,
    `<meta data-seo property="og:site_name" content="${NAME}" />`,
    `<meta data-seo name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ")
}

const template = (await readFile(join(dist, "index.html"), "utf8")).replaceAll("__SITE_URL__", SITE_URL)
const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/

for (const r of routes) {
  const html = template.replace(SEO_BLOCK, metaBlock(r))
  const out = r.path === "/" ? join(dist, "index.html") : join(dist, r.path, "index.html")
  await mkdir(dirname(out), { recursive: true })
  await writeFile(out, html)
}

// Halaman 404 untuk hosting statis (rute admin/portal tetap ditangani _redirects -> index.html)
await writeFile(join(dist, "404.html"), template.replace(SEO_BLOCK, metaBlock({ path: "/", title: "Halaman tidak ditemukan", description: "Halaman tidak ditemukan.", noindex: true })))

const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${pageUrl(r.path)}</loc><lastmod>${r.lastmod || today}</lastmod><priority>${r.priority}</priority></url>`).join("\n")}
</urlset>
`
await writeFile(join(dist, "sitemap.xml"), sitemap)

const robots = (await readFile(join(dist, "robots.txt"), "utf8")).replace(/Sitemap: .*/, `Sitemap: ${SITE_URL}/sitemap.xml`)
await writeFile(join(dist, "robots.txt"), robots)

if (!env.VITE_SITE_URL) console.warn(`⚠ VITE_SITE_URL belum diisi; sitemap & canonical memakai ${SITE_URL}`)
console.log(`prerender: ${routes.length} halaman (${projects.length} studi kasus dari API) + sitemap.xml`)
