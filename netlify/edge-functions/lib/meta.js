// Bagian murni dari landing-meta.js, supaya bisa dites tanpa Netlify (scripts/landing-meta.test.mjs).
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const ringkas = (s, n) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim()
  return t.length > n ? `${t.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : t
}

/** Foto pertama yang terisi: foto utama lebih dulu, lalu blok lain menurut urutannya */
export function fotoPertama(blok = []) {
  const urut = [...blok.filter((b) => b.type === "Pembuka"), ...blok.filter((b) => b.type !== "Pembuka")]
  for (const { props = {} } of urut) {
    const foto = props.foto || (Array.isArray(props.items) && props.items.find((i) => i?.foto)?.foto)
    if (foto) return foto
  }
  return ""
}

/** Meta satu landing page. Judulnya sama dengan yang dipasang <Seo> di browser. */
export function metaLanding({ name, slug, content }, { siteUrl, preview }) {
  const isi = content?.content ?? []
  const root = content?.root?.props ?? {}
  const pembuka = isi.find((b) => b.type === "Pembuka")?.props ?? {}
  const judul = `${root.title || name} · AndDev`
  const deskripsi = ringkas(root.deskripsi || pembuka.teks || "", 200)
  const foto = fotoPertama(isi).replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, "$1f_jpg,q_auto,w_1200,h_630,c_fill/")
  const gambar = /^https:\/\//.test(foto) ? foto : `${siteUrl}${foto.startsWith("/") ? foto : "/og-image.png"}`
  const ukuranPasti = !foto || foto.includes("/f_jpg,q_auto,w_1200,h_630,c_fill/")
  const url = `${siteUrl}/p/${slug}/`
  const og = (k, v) => `<meta data-seo property="og:${k}" content="${esc(v)}" />`
  return [
    `<title data-seo>${esc(judul)}</title>`,
    deskripsi && `<meta data-seo name="description" content="${esc(deskripsi)}" />`,
    preview ? `<meta data-seo name="robots" content="noindex,nofollow" />` : `<link data-seo rel="canonical" href="${esc(url)}" />`,
    og("title", judul),
    deskripsi && og("description", deskripsi),
    og("type", "website"),
    !preview && og("url", url),
    og("image", gambar),
    ukuranPasti && og("image:width", "1200"),
    ukuranPasti && og("image:height", "630"),
    og("locale", "id_ID"),
    og("site_name", "AndDev"),
    `<meta data-seo name="twitter:card" content="summary_large_image" />`,
  ].filter(Boolean)
}

/** Ganti semua meta bertanda data-seo di HTML hasil build */
export function gantiMeta(html, meta) {
  const bersih = html.replace(/\s*<title data-seo>[\s\S]*?<\/title>/, "").replace(/\s*<(?:meta|link) data-seo[^>]*>/g, "")
  return bersih.replace("</head>", () => `  ${meta.join("\n    ")}\n  </head>`)
}
