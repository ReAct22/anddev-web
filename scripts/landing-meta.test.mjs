// Jalankan: npm test
import assert from "node:assert/strict"
import test from "node:test"
import { gantiMeta, metaLanding } from "../netlify/edge-functions/lib/meta.js"
import handler from "../netlify/edge-functions/landing-meta.js"

const HTML = `<head>
    <title data-seo>AndDev</title>
    <meta data-seo name="description" content="umum" />
    <link data-seo rel="canonical" href="https://and-dev.my.id/" />
    <script>1</script>
  </head><body></body>`
const blok = (type, props) => ({ type, props })
const data = (isi, root = {}) => ({ name: "Promo", slug: "promo", content: { root: { props: root }, content: isi } })
const opsi = { siteUrl: "https://and-dev.my.id" }
const cloud = "https://res.cloudinary.com/x/image/upload/v1/a.png"

test("meta umum diganti dan isi halaman di-escape", () => {
  const hasil = gantiMeta(HTML, metaLanding(data([blok("Pembuka", { teks: "Isi $& teks" })], { title: `A "B" <script>` }), opsi))
  assert.equal(hasil.match(/<title/g).length, 1)
  assert.ok(hasil.includes("A &quot;B&quot; &lt;script&gt; · AndDev"))
  assert.ok(hasil.includes("Isi $&amp; teks"))
  assert.ok(hasil.includes('href="https://and-dev.my.id/p/promo/"'))
  assert.ok(!hasil.includes('content="umum"') && hasil.includes("<script>1</script>"))
})

test("gambar: foto utama dulu, lalu galeri, lalu gambar umum", () => {
  const gambar = (isi) => metaLanding(data(isi), opsi).find((m) => m.includes('og:image"'))
  const galeri = blok("Galeri", { items: [{ foto: "" }, { foto: "/img/b.webp" }] })
  assert.ok(gambar([galeri, blok("Pembuka", { foto: cloud })]).includes("upload/f_jpg,q_auto,w_1200,h_630,c_fill/v1/a.png"))
  assert.ok(gambar([blok("Pembuka", { foto: "" }), galeri]).includes("https://and-dev.my.id/img/b.webp"))
  assert.ok(gambar([]).includes("https://and-dev.my.id/og-image.png"))
})

const jalankan = async (path, api) => {
  const asli = globalThis.fetch
  let diminta
  globalThis.fetch = async (u) => ((diminta = u), api())
  try {
    const res = await handler(new Request(`https://and-dev.my.id${path}`), { next: async () => new Response(HTML, { headers: { "content-type": "text/html" } }) })
    return { status: res.status, html: await res.text(), diminta }
  } finally {
    globalThis.fetch = asli
  }
}

test("handler: tayang, preview, tidak ada, dan API mati", async () => {
  const ok = () => Response.json({ data: data([], { title: "Judul" }) })
  const tayang = await jalankan("/p/promo/", ok)
  assert.ok(tayang.diminta.endsWith("/public/landing-pages/promo") && tayang.html.includes("Judul · AndDev"))
  const preview = await jalankan("/p/preview/abc", ok)
  assert.ok(preview.diminta.endsWith("/public/landing-previews/abc") && preview.html.includes("noindex") && !preview.html.includes("canonical"))
  assert.equal((await jalankan("/p/x", () => new Response("{}", { status: 404 }))).status, 404)
  const mati = await jalankan("/p/x", () => Promise.reject(new Error("mati")))
  assert.ok(mati.status === 200 && mati.html === HTML)
})
