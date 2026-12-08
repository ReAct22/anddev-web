import postsJson from "./posts.json"

// Katalog game & studi kasus diatur dari Admin › Portofolio (API GET /public/portfolios), bukan dari file ini.

// Testimoni: isi HANYA dengan testimoni asli dari klien/partner/publisher (dengan izin). Bagian testimoni otomatis
// tersembunyi selama array ini kosong.
// Contoh: { name: "Nama", role: "Founder, Studio X", quote: "...", avatar: "/img/testi/x.jpg" }
export const TESTIMONIALS = []

// Game rilis / aset siap pakai diatur dari Admin › Produk (API GET /public/products), bukan dari file ini.

// Devlog & Blog: artikel ada di posts.json. content: array paragraf (string) atau { "h": "Subjudul" } / { "code": "..." }.
// Tulis artikel asli; published: false tidak akan tampil. Menu Devlog/Blog muncul otomatis bila ada artikel terbit.
export const POSTS = postsJson
export const PUBLISHED_POSTS = POSTS.filter((p) => p.published)
export const getPost = (slug) => PUBLISHED_POSTS.find((p) => p.slug === slug)

export const ABOUT = {
  intro:
    "AndDev adalah studio game independen yang didirikan oleh Andrean Ahmad Fauzi. Kami membangun game orisinal untuk PC, Mobile, dan Web, sekaligus membuka kolaborasi pengembangan game, gamifikasi, dan porting menggunakan Unity, Godot, serta Unreal Engine.",
  story: [
    "TODO: Ceritakan awal mula AndDev terjun ke dunia game development dan game apa yang sedang atau ingin Anda wujudkan.",
    "TODO: Jelaskan filosofi desain studio Anda (misalnya fokus pada game feel yang responsif, replayability, dan performa ringan).",
  ],
  // Taruh foto studio/founder di public/img/andrean.jpg (rasio 4:5, minimal 800px lebar) lalu isi path-nya
  photo: "",
  values: [
    { title: "Game feel nomor satu", text: "Kontrol yang responsif, feedback visual-audio yang pas, dan iterasi playtest sejak hari pertama." },
    { title: "Playable lebih cepat", text: "Kami mengutamakan prototype yang bisa langsung dimainkan untuk membuktikan keseruan mekanik sebelum skala diperbesar." },
    { title: "Performa & kode bersih", text: "Arsitektur modular yang dioptimasi agar berjalan mulus di PC, mobile, maupun browser." },
  ],
  experience: [
    { period: "TODO: tahun - sekarang", title: "Founder & Game Developer · AndDev Studio", text: "TODO: ringkasan game orisinal & proyek klien yang dikerjakan." },
    { period: "TODO: tahun", title: "TODO: pengalaman sebelumnya / game jam", text: "TODO: pencapaian, rilis, atau partisipasi game jam." },
  ],
}
