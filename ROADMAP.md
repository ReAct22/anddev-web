# ROADMAP AndDev

> **Catatan lama** (sebelum backend & production). Rencana terbaru ada di [README-NEXT.md](README-NEXT.md).

Prioritas dari yang paling berdampak untuk dapat client pertama.
Legenda: [x] selesai · [~] kode selesai, **isi/aksi dari Anda** masih diperlukan (cari teks `TODO:` di `src/`, tampil kuning) · [ ] belum.

Proyek sudah pindah dari HTML statis ke **React + Vite + Tailwind v4 + shadcn/ui** (folder ini). Versi HTML lama ada di `anddev.zip`.

## 1. Kepercayaan & konversi

- [~] Halaman **Tentang** (`/tentang`): intro, cerita, prinsip, pengalaman, slot foto. Isi cerita pribadi + foto di `src/data/content.js`
- [x] Halaman **Layanan** (`/layanan`): deskripsi, deliverable, paket Basic / Pro / Custom
  - [~] Isi kisaran harga di `src/data/services.js` (`PLANS[].price`)
- [~] Tombol **WhatsApp** (navbar, hero, footer, tombol melayang, CTA). Isi nomor di `.env.local` (`VITE_WA_NUMBER`) atau `src/config/site.js`
- [x] Form kontak: validasi, kirim via WhatsApp/email dengan pesan terisi, prefill `?paket=`, honeypot anti-spam, tersimpan sebagai inquiry di admin
- [~] Halaman detail proyek otomatis dari `src/data/projects.json` (masalah → solusi → teknologi → hasil + screenshot). Isi cerita nyata + screenshot
- [~] Studi kasus CRM Omni & Shift Management sudah disiapkan dengan `published: false`. Ubah ke `true` setelah dipastikan boleh dipublikasikan
- [x] Bagian testimoni (otomatis tampil bila `TESTIMONIALS` di `content.js` diisi; isi hanya dengan testimoni asli)
- [x] FAQ accordion + structured data FAQPage (sesuaikan jawaban di `src/data/faq.js`)

## 2. Konsistensi tampilan

- [x] Semua halaman memakai sistem desain yang sama (shadcn/ui + token brand ungu)
- [x] Navbar, footer, menu mobile (Sheet) jadi komponen bersama
- [x] Mode gelap (ikut preferensi sistem, tombol di navbar & admin)
- [x] Favicon & gambar Open Graph 1200x630 (`public/og-image.svg` → png otomatis saat build)
- [~] Logo: sementara memakai logo `</A>` buatan baru. Ganti bila sudah ada logo final (`src/components/brand.jsx`, `public/favicon.svg`)

## 3. Migrasi ke shadcn/ui

- [x] Vite + React 19 + Tailwind v4 + `shadcn init` (JavaScript; TypeScript bisa ditambah nanti bila perlu)
- [x] Komponen: Button, Card, Badge, Sheet, Accordion, Dialog, AlertDialog, Select, Table, Tabs, Sidebar, Chart, dll.
- [x] Animasi: Motion (transisi halaman, reveal saat scroll, progress bar, tombol WA), Anime.js (judul hero, blob dekoratif; dimuat lazy)
- [ ] Opsional: pindah ke Laravel + Inertia + React supaya satu codebase (lihat README)

## 4. SEO & performa

- [x] Meta per halaman, canonical, Open Graph, Twitter card (`<Seo>` + `src/data/seo.json`)
- [x] Prerender meta statis per rute untuk crawler WhatsApp/Facebook/LinkedIn (`scripts/prerender.mjs`)
- [x] `sitemap.xml` (otomatis), `robots.txt`, structured data Person / ProfessionalService / Service / FAQPage / CreativeWork
- [x] Code splitting per halaman, Anime.js lazy, gambar `loading="lazy"` + ukuran tetap, cache header aset
- [~] Gambar: simpan screenshot sebagai WebP di `public/img/` (lihat `public/img/README.md`)
- [ ] Skor Lighthouse > 90: jalankan setelah deploy & gambar asli terpasang (Chrome DevTools → Lighthouse)
- [ ] Domain + HTTPS + hosting: Cloudflare Pages / Netlify (`_redirects` & `_headers` sudah ada). Isi `VITE_SITE_URL`
- [~] Analytics siap (Plausible / GA4 via `.env`). [ ] Daftarkan Google Search Console & kirim sitemap

## 5. Produk & bisnis

- [~] Halaman **Produk** (`/produk`): fitur, harga, tombol demo. Isi harga/status, dan `demoUrl` bila demo sudah ada
- [ ] Demo live read-only untuk CRM Omni / AbsenBot (data dummy) → isi `demoUrl` di `content.js` / `projects.json`
- [x] Template proposal & perjanjian kerja (SOW): `docs/templates/`
- [x] Invoice (admin: buat, item, total, cetak/PDF) & pelacakan proyek untuk klien (portal `/portal/:token`). Backend: lihat README-BACKEND
- [~] Blog (`/blog`, `/blog/:slug`) siap; menu muncul otomatis setelah ada artikel `published` di `src/data/posts.json`
- [ ] Profil LinkedIn, GitHub, Upwork, Fastwork, Sribulancer → isi tautannya di `SITE.socials` (otomatis tampil di footer)

## 5b. Admin panel

- [x] Panel admin React (`/admin`): login, dashboard (grafik Recharts), inquiry, klien, proyek, invoice, pengaturan, mode gelap, sidebar lipat
- [x] CRUD klien: tambah/ubah (form terisi saat mode ubah), cari, filter, paginasi, hapus dengan konfirmasi
- [x] Proyek: URL proyek + tombol Cek + switch **Tampilkan ke klien**; URL tampil di tabel & di portal bila `url_visible`
- [x] Halaman detail proyek, unggah file (drag & drop, saklar terlihat klien), tahapan, tautan portal
- [x] Inquiry dari form kontak masuk ke admin; tombol "Jadikan klien"
- [x] Chart.js/Motion/Anime.js dari CDN diganti paket npm (Recharts, motion, animejs)
- [ ] **Backend Laravel API**: ikuti [README-BACKEND.md](README-BACKEND.md), lalu isi `VITE_API_URL`. Sampai itu, admin berjalan di mode demo (localStorage)
- [ ] Notifikasi inquiry (email / WhatsApp) — bagian dari backend

## 6. Kualitas teknis

- [x] Aksesibilitas: skip link, label form, `aria-invalid`, fokus keyboard (Radix), alt text, `prefers-reduced-motion`
- [x] Data proyek di satu file JSON, kartu & halaman detail dibuat otomatis
- [x] ESLint bersih, build produksi lolos, semua rute dicek render tanpa error console (desktop & mobile 390px)
- [ ] Uji lintas browser & perangkat nyata (Chrome, Safari iOS, Firefox, Android) setelah deploy
- [ ] Cek kontras warna dengan Lighthouse

## Langkah berikutnya yang disarankan

1. Isi `.env.local` (WA, email, URL) dan semua teks `TODO:`; pasang screenshot proyek + foto
2. Deploy ke Cloudflare Pages / Netlify + domain → Search Console + Lighthouse
3. Bangun backend mengikuti README-BACKEND.md (mulai dari login + `POST /public/inquiries`)
4. Buat demo read-only CRM Omni / AbsenBot dan tulis artikel blog pertama
