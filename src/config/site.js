// Data kontak dan identitas situs. Ubah CUKUP di sini (atau lewat file .env, lihat .env.example).
// Nilai yang masih diawali "TODO:" akan tampil kuning di halaman sebagai pengingat.

const env = import.meta.env

export const SITE = {
  name: "AndDev",
  owner: "Andrean Ahmad Fauzi",
  tagline: "Studio Game, Website & Sistem Informasi",
  description:
    "AndDev, usaha Andrean Ahmad Fauzi: pembuat game The Fantasy, sekaligus jasa website, sistem informasi custom, integrasi API, dan game pesanan.",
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
// Halaman booking hanya dipakai bila server kantor hidup: isi VITE_KONSULTASI_AKTIF=true.
// Selain itu tombol konsultasi membuka WhatsApp, supaya pengunjung tidak mendarat di halaman 404.
export const BOOKING_AKTIF = env.VITE_KONSULTASI_AKTIF === "true"
export const konsultasiLink = () =>
  BOOKING_AKTIF ? `${KANTOR_URL}/konsultasi` : waLink("Halo Andrean, saya mau jadwalkan konsultasi gratis. Kebutuhan saya: ")

/** Salinan form kontak ke kantor AndDev agar tim CS tetap menindaklanjuti walau pesan WA/email batal dikirim. Tidak ditunggu. */
export function kirimKeKantor(values) {
  try {
    return fetch(`${KANTOR_URL}/kontak`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values), keepalive: true }).catch(() => {})
  } catch {
    return Promise.resolve()
  }
}

export function waLink(text = "Halo Andrean, saya mau tanya soal AndDev.") {
  return `https://wa.me/${SITE.wa}?text=${encodeURIComponent(text)}`
}

export function mailLink(subject = "Konsultasi - AndDev", body = "") {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
