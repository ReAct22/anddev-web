import projectsJson from "./projects.json"
import postsJson from "./posts.json"

// Studi kasus portofolio (statis). Hanya yang published: true yang tampil di website.
export const PROJECTS = projectsJson.filter((p) => p.published)
export const getProject = (slug) => PROJECTS.find((p) => p.slug === slug)

// Testimoni: isi HANYA dengan testimoni asli dari client (dengan izin). Bagian testimoni otomatis
// tersembunyi selama array ini kosong.
// Contoh: { name: "Nama Client", role: "Pemilik, Toko X", quote: "...", avatar: "/img/testi/x.jpg" }
export const TESTIMONIALS = []

// Produk siap pakai. demoUrl: tautan demo read-only dengan data dummy (kosongkan bila belum ada).
export const PRODUCTS = [
  {
    slug: "crm-omni",
    name: "CRM Omni",
    tagline: "Inbox WhatsApp terpusat untuk tim CS dan sales.",
    features: [
      "Satu inbox untuk banyak nomor WhatsApp Business API",
      "Assign percakapan ke agent, label, dan catatan",
      "Template pesan dan balasan cepat",
      "Laporan respons dan performa agent",
    ],
    pricing: "TODO: model harga (langganan per bulan / lisensi)",
    demoUrl: "",
    status: "TODO: tersedia / segera",
  },
  {
    slug: "absenbot",
    name: "AbsenBot",
    tagline: "Absensi karyawan lewat chat, tanpa aplikasi tambahan.",
    features: [
      "Check-in dan check-out lewat chat",
      "Rekap kehadiran harian dan bulanan",
      "Ekspor laporan ke Excel",
      "Pengaturan jam kerja dan shift",
    ],
    pricing: "TODO: model harga (langganan per bulan / lisensi)",
    demoUrl: "",
    status: "TODO: tersedia / segera",
  },
]

// Blog: artikel ada di posts.json. content: array paragraf (string) atau { "h": "Subjudul" } / { "code": "..." }.
// Tulis artikel asli; published: false tidak akan tampil. Menu Blog muncul otomatis bila ada artikel terbit.
export const POSTS = postsJson
export const PUBLISHED_POSTS = POSTS.filter((p) => p.published)
export const getPost = (slug) => PUBLISHED_POSTS.find((p) => p.slug === slug)

export const ABOUT = {
  intro:
    "Saya Andrean, developer PHP/Laravel yang mengerjakan frontend, backend, dan integrasi API, termasuk sistem inbox omnichannel dengan WhatsApp Business API. Saya membangun AndDev agar bisnis bisa punya sistem yang rapi, mudah dipakai, dan benar-benar menyelesaikan masalah sehari-hari.",
  story: [
    "TODO: Kenapa mulai AndDev. Ceritakan dengan bahasa sendiri, 2-4 kalimat.",
    "TODO: Apa yang Anda pedulikan dalam bekerja (komunikasi, kerapian kode, tenggat).",
  ],
  // Taruh foto di public/img/andrean.jpg (rasio 4:5, minimal 800px lebar) lalu isi path-nya
  photo: "",
  values: [
    { title: "Komunikasi jelas", text: "Update berkala dan bahasa yang mudah dipahami, bukan istilah teknis." },
    { title: "Solusi secukupnya", text: "Fitur yang benar-benar dipakai, bukan yang sekadar terlihat canggih." },
    { title: "Bisa dirawat", text: "Kode rapi dan terdokumentasi supaya sistem awet dan mudah dikembangkan." },
  ],
  experience: [
    { period: "TODO: tahun - sekarang", title: "Freelance Developer · AndDev", text: "TODO: ringkasan pekerjaan." },
    { period: "TODO: tahun", title: "TODO: posisi · perusahaan", text: "TODO: ringkasan pekerjaan." },
  ],
}
