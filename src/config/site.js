// Data kontak dan identitas situs. Ubah CUKUP di sini (atau lewat file .env, lihat .env.example).
// Nilai yang masih diawali "TODO:" akan tampil kuning di halaman sebagai pengingat.

const env = import.meta.env

export const SITE = {
  name: "AndDev",
  owner: "Andrean Ahmad Fauzi",
  tagline: "Jasa & Produk IT",
  description:
    "AndDev oleh Andrean Ahmad Fauzi: pembuatan website, sistem informasi custom, integrasi API, dan konsultasi IT.",
  // URL produksi tanpa garis miring di akhir. Dipakai untuk canonical, Open Graph, dan sitemap.
  url: env.VITE_SITE_URL || "https://anddev.example.com",
  // Nomor WhatsApp format internasional tanpa + (contoh 6281234567890)
  wa: env.VITE_WA_NUMBER || "6285880591614",
  email: env.VITE_CONTACT_EMAIL || "anddev@and-dev.my.id",
  responseHours: "TODO: Isi jam respon, misal Senin-Sabtu, 09.00-20.00 WIB",
  location: "Indonesia",
  // Kosongkan ("") untuk menyembunyikan dari footer
  socials: {
    linkedin: "",
    github: "",
    instagram: "",
    upwork: "",
    fastwork: "",
    sribulancer: "",
  },
  ogImage: "/og-image.png",
}

export const isPlaceholder = (v) => typeof v === "string" && (v.startsWith("TODO:") || v.includes("XXXX") || v === "email@domain.com")

export function waLink(text = "Halo Andrean, saya tertarik dengan layanan AndDev.") {
  return `https://wa.me/${SITE.wa}?text=${encodeURIComponent(text)}`
}

export function mailLink(subject = "Konsultasi AndDev", body = "") {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
