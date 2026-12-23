# AndDev Web

Website portofolio + panel admin AndDev. React 19, Vite, Tailwind CSS v4, shadcn/ui, Motion, Anime.js.

- **Website publik**: Home, Layanan & paket & FAQ, Proyek (studi kasus), Produk, Tentang, Blog, Kontak.
- **Portal klien**: `/portal/:token`, klien memantau progres proyek tanpa login.
- **Panel admin**: `/admin` (dashboard, inquiry, klien, proyek + file, invoice, pengaturan).

Backend: proyek Laravel terpisah **api-anddev** (Laravel 13 + Sanctum, di Railway). Kontrak API yang dipakai frontend
ada di **[README-API.md](README-API.md)** (rancangan awal: [README-BACKEND.md](README-BACKEND.md)). `VITE_API_URL` wajib
diisi; tidak ada lagi mode demo/mock.

Rencana & backlog pengembangan berikutnya: **[README-NEXT.md](README-NEXT.md)**.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173  (admin: /admin, login dengan akun admin API)
npm run build      # build + prerender meta per halaman + sitemap -> dist/
npm run preview    # cek hasil build
npm run lint
```

Salin `.env.example` menjadi `.env.local` dan isi bila perlu. `npm run build` otomatis memakai `.env.production`
(API produksi Railway). Untuk `npm run dev` buat `.env.local` berisi `VITE_API_URL`, mis. API lokal Laragon
`http://api-anddev.test/api/v1` (data produksi tidak ikut berubah saat uji coba).

## Yang perlu Anda isi sebelum rilis

Cari teks **`TODO:`** di `src/` (tampil kuning di halaman):

| File | Isi |
|---|---|
| `.env.local` / `src/config/site.js` | Nomor WhatsApp, email, jam respon, URL situs, tautan sosial/freelance |
| `src/data/services.js` | Kisaran harga paket (`PLANS[].price`) |
| Admin › Portofolio | Cerita studi kasus (masalah, solusi, hasil). Tayang hanya bila boleh dipublikasikan |
| `src/data/content.js` | Cerita "Tentang", foto, pengalaman, harga & status produk, testimoni asli |
| `src/data/faq.js` | Sesuaikan jawaban FAQ |
| `src/data/posts.json` | Artikel blog (menu Blog muncul otomatis bila ada artikel `published`) |
| `public/img/` | Screenshot proyek & foto profil (lihat `public/img/README.md`) |
| `src/components/brand.jsx`, `public/favicon.svg`, `public/og-image.svg` | Logo final (bila ada) |

## Struktur

```text
src/
  config/site.js         kontak & identitas (satu tempat)
  data/                  konten statis: layanan, paket, FAQ, blog, SEO per halaman (produk & portofolio dari API)
  components/ui/         komponen shadcn/ui (hasil generator, jangan diubah manual)
  components/site/       navbar, footer, tombol WA, blok konten, animasi (Reveal/Stagger), <Seo>
  components/admin/kit   tabel, filter, paginasi, dialog hapus, field form
  layouts/               SiteLayout (transisi halaman), AdminRoot (auth), AdminLayout (sidebar)
  pages/                 halaman publik; pages/admin/ halaman admin
  services/index.js      SEMUA akses data ke API -> kontrak README-API.md
  lib/api.js             fetch + token Sanctum + error 422
scripts/
  prerender.mjs          HTML statis per rute (title/OG untuk crawler WA/Facebook) + sitemap.xml
  og-image.mjs           public/og-image.svg -> og-image.png
docs/templates/          template proposal & perjanjian kerja (SOW)
```

### Menambah komponen shadcn

```bash
npx shadcn@latest add <nama>
```

> Catatan: generator kadang menulis `import { cn } from "cn"`. Ganti menjadi `@/lib/utils` (paket npm `cn` bukan utilitas shadcn).

## Deploy (Netlify: https://and-devgo.netlify.app)

- Build command `npm run build`, output `dist`, Node 20+.
- Environment variable: `VITE_SITE_URL`, `VITE_WA_NUMBER`, `VITE_CONTACT_EMAIL`. `VITE_API_URL` sudah ada di
  `.env.production`; isi di dashboard hosting hanya bila ingin menimpanya.
- **CORS**: tambahkan semua domain produksi ke `FRONTEND_URL` di variabel Railway API (pisahkan dengan koma, tanpa garis
  miring di akhir), mis.
  `FRONTEND_URL=http://localhost:5173,https://and-devgo.netlify.app,https://and-dev.my.id,https://www.and-dev.my.id`.
  **Ubah variabel ini di Railway SEBELUM merge/deploy perubahan domain `and-dev.my.id`**; tanpa itu admin, form
  kontak, dan portal gagal dengan "Tidak dapat terhubung ke server".
- Setelah deploy, jalankan checklist di [README-API.md §18](README-API.md#18-checklist-uji-dari-ui).
- `public/_redirects` (fallback SPA) dan `public/_headers` (cache & keamanan) sudah disiapkan.
- Setelah domain aktif: daftarkan di Google Search Console, kirim `https://domain/sitemap.xml`.
- Analytics: isi `VITE_PLAUSIBLE_DOMAIN` atau `VITE_GA_ID` (tidak aktif di `/admin` dan `/portal`).

## Alternatif: satu codebase dengan Laravel

Bila ingin frontend & backend dalam satu proyek, halaman di `src/pages` bisa dipindah ke Laravel + Inertia + React
(`laravel new --react`). Komponen `components/ui`, `components/site`, dan `data/` dapat disalin apa adanya; yang berubah
hanya routing (Inertia) dan `services/` (diganti props dari controller).

## Bahasa Inggris

Teks situs utama ditulis `t("Teks Indonesia")` dari `useT()` (`src/lib/bahasa.js`). Konstanta di luar komponen ditandai `teks("...")`.
Setelah menambah atau mengubah teks, jalankan `npm run teks` (otomatis saat `npm run build`), lalu buka Admin › Terjemahan setelah deploy.
Portal klien, admin, dan halaman Landing Page Builder tetap berbahasa Indonesia.
