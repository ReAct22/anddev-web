// Data kontak dan identitas situs. Ubah CUKUP di sini (atau lewat file .env, lihat .env.example).
// Nilai yang masih diawali "TODO:" akan tampil kuning di halaman sebagai pengingat.

const env = import.meta.env

export const SITE = {
  name: "AndDev",
  owner: "Andrean Ahmad Fauzi",
  tagline: "Indie Game Studio",
  description:
    "AndDev Game Studio oleh Andrean Ahmad Fauzi: membangun game orisinal untuk PC, Mobile, dan Web, serta jasa pembuatan game custom, gamifikasi, dan kolaborasi studio.",
  // URL produksi tanpa garis miring di akhir. Dipakai untuk canonical, Open Graph, dan sitemap.
  url: (env.VITE_SITE_URL || "https://and-dev.my.id").replace(/\/$/, ""),
  // Nomor WhatsApp format internasional tanpa + (contoh 6281234567890)
  wa: env.VITE_WA_NUMBER || "6281703612342",
  email: env.VITE_CONTACT_EMAIL || "anddev@and-dev.my.id",
  responseHours: "TODO: Isi jam respon, misal Senin-Sabtu, 09.00-20.00 WIB",
  location: "Indonesia",
  // Kosongkan ("") untuk menyembunyikan dari footer
  socials: {
    linkedin: "",
    github: "",
    instagram: "https://www.instagram.com/anddev9/",
    tiktok: "https://www.tiktok.com/@anddev46",
    upwork: "",
    fastwork: "",
    sribulancer: "",
  },
  ogImage: "/og-image.png",
}

/**
 * URL absolut sebuah halaman, selalu diakhiri "/". Hosting (Netlify) mengalihkan /layanan -> /layanan/ (301),
 * jadi canonical, og:url, sitemap, dan JSON-LD harus memakai bentuk ber-garis-miring agar tidak menunjuk ke redirect.
 * Harus sama dengan pageUrl() di scripts/prerender.mjs.
 */
export const pageUrl = (path = "/") => `${SITE.url}${!path || path === "/" ? "/" : path.replace(/\/?$/, "/")}`

export const isPlaceholder = (v) => typeof v === "string" && (v.startsWith("TODO:") || v.includes("XXXX") || v === "email@domain.com")

// Server kantor AndDev (penerima salinan form kontak & halaman booking konsultasi). Hanya URL publik.
export const KANTOR_URL = (env.VITE_KANTOR_URL || "https://kantor-ai-anddev-production.up.railway.app").replace(/\/$/, "")
export const konsultasiLink = () => `${KANTOR_URL}/konsultasi`

/** Salinan form kontak ke kantor AndDev agar tim CS tetap menindaklanjuti walau pesan WA/email batal dikirim. Tidak ditunggu. */
export function kirimKeKantor(values) {
  try {
    return fetch(`${KANTOR_URL}/kontak`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values), keepalive: true }).catch(() => {})
  } catch {
    return Promise.resolve()
  }
}

export function waLink(text = "Halo Andrean, saya tertarik dengan AndDev Game Studio.") {
  return `https://wa.me/${SITE.wa}?text=${encodeURIComponent(text)}`
}

export function mailLink(subject = "Konsultasi Game Dev - AndDev Studio", body = "") {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
