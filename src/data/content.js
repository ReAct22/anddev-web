import postsJson from "./posts.json" with { type: "json" }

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
    "AndDev adalah usaha perorangan Andrean Ahmad Fauzi. Andrean membuat game sendiri, dan mengerjakan website, sistem informasi, serta integrasi API untuk klien. Anda berbicara langsung dengan orang yang menulis kodenya.",
  story: [
    "TODO: Ceritakan awal mula AndDev dan kenapa memilih membuat game sambil mengerjakan jasa web.",
    "TODO: Jelaskan apa yang Anda pedulikan dalam bekerja (komunikasi, kerapian kode, tenggat).",
  ],
  // Taruh foto di public/img/andrean.jpg (rasio 4:5, minimal 800px lebar) lalu isi path-nya
  photo: "",
  values: [
    { title: "Bisa dicoba sejak awal", text: "Game dimulai dari prototype, sistem dimulai dari satu alur yang berjalan. Anda menilai dari yang bisa dipakai, sejak tahap awal." },
    { title: "Fitur secukupnya", text: "Kami mengerjakan yang benar-benar dipakai. Sisanya bisa menyusul setelah Anda tahu kebutuhannya." },
    { title: "Bisa dirawat", text: "Kode dirapikan dan didokumentasikan supaya Anda, atau developer lain, bisa melanjutkannya." },
  ],
  experience: [
    { period: "TODO: tahun - sekarang", title: "TODO: pemilik AndDev", text: "TODO: ringkasan game dan proyek klien yang dikerjakan." },
    { period: "TODO: tahun", title: "TODO: pengalaman sebelumnya", text: "TODO: ringkasan pekerjaan." },
  ],
}
