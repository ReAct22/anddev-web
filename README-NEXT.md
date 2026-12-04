# AndDev: pengembangan berikutnya

Catatan kerja untuk melanjutkan website portofolio AndDev. Isinya: apa yang **sudah jalan di production**, apa yang
**harus dibereskan dulu**, dan **backlog fitur** beserta file yang perlu disentuh. Diperbarui 1 Desember 2026.

> `ROADMAP.md` adalah catatan lama (masa mode demo/mock). Pakai dokumen ini sebagai acuan terbaru.

---

## Daftar isi

1. [Kondisi sekarang](#1-kondisi-sekarang)
2. [Wajib sebelum promosi](#2-wajib-sebelum-promosi)
3. [Backlog fitur](#3-backlog-fitur)
4. [Cara menambah fitur (pola yang dipakai)](#4-cara-menambah-fitur-pola-yang-dipakai)
5. [Deploy](#5-deploy)
6. [Peta file penting](#6-peta-file-penting)

---

## 1. Kondisi sekarang

| Bagian            | Lokasi                                                        | Catatan                                                       |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| Frontend (repo)   | `c:\laragon\www\anddev-web`                                   | React 19 + Vite + Tailwind v4 + shadcn/ui, JavaScript         |
| Frontend (live)   | https://and-devgo.netlify.app                                 | Netlify terhubung Git: push = deploy otomatis                 |
| Backend (repo)    | `c:\laragon\www\api-anddev`                                   | Laravel 13 + Sanctum                                          |
| Backend (live)    | https://api-anddev-production.up.railway.app/api/v1           | Railway terhubung Git: push = deploy otomatis                 |
| Gambar            | Cloudinary                                                    | Upload langsung dari browser admin, signature dari API        |
| Kontrak API       | `README-API.md` (salinan ada di kedua repo)                   | Ubah di dua repo sekaligus                                    |

**Sudah jalan**

- Situs publik: Beranda, Layanan (paket + FAQ), Proyek (`/proyek`, `/proyek/:slug`), Produk, Tentang, Kontak, Blog
  (muncul bila ada artikel terbit).
- Data dari API: form kontak → inquiry, katalog **Produk**, studi kasus **Portofolio**, portal klien `/portal/:token`.
- Admin `/admin`: dashboard, inquiry (+ jadikan klien), klien, proyek klien (file, tahapan, portal), invoice (+ cetak),
  produk, portofolio, pengaturan. Upload gambar produk/portofolio ke Cloudinary.
- Production hardening: error 401/422/429/5xx rapi, token tidak hilang saat API lambat, signed URL file di-refresh
  otomatis, chunk lama setelah deploy → reload otomatis, teks `TODO:` disembunyikan dari pengunjung.
- Prerender meta/Open Graph per halaman (termasuk tiap studi kasus dari API) + `sitemap.xml`.

---

## 2. Wajib sebelum promosi

Urut dari yang paling merugikan bila dibiarkan.

### 2.1 ~~Nomor WhatsApp & email masih placeholder~~ (selesai 1 Des 2026; nomor diganti 3 Des 2026)

`.env.production` sudah berisi `VITE_WA_NUMBER=6281703612342` dan `VITE_CONTACT_EMAIL=anddev@and-dev.my.id`
(juga jadi nilai cadangan di `src/config/site.js`). Pastikan `dist/` hasil build terbaru sudah di-upload ke Netlify.
Bila nomor/email berganti, ubah keduanya lalu build ulang.

### 2.2 Data portofolio production masih kosong

`GET /public/portfolios` membalas 0 data, jadi Beranda dan `/proyek` menampilkan "Studi kasus sedang disiapkan".

```bash
cd /c/laragon/www/api-anddev
railway run -s api-anddev php artisan db:seed --class=PortfolioSeeder
```

Lalu lengkapi isi, unggah screenshot, dan nyalakan **Tayang** di Admin › Portofolio. Build ulang frontend agar
`/proyek/{slug}` punya preview link sendiri.

### 2.3 Konten yang masih `TODO:`

Teks `TODO:` tidak terlihat oleh pengunjung di production (disembunyikan), tapi bagiannya jadi kosong. Cari dengan
`npm run dev` (tampil kuning) atau `grep -rn "TODO:" src`.

| File                     | Yang diisi                                                     |
| ------------------------ | -------------------------------------------------------------- |
| `src/config/site.js`     | `responseHours` (jam respon), `socials` (LinkedIn, GitHub, dst.) |
| `src/data/services.js`   | `PLANS[].price` paket Basic & Pro                              |
| `src/data/content.js`    | Cerita "Tentang", pengalaman kerja, `ABOUT.photo`              |
| `src/data/faq.js`        | Jawaban FAQ sesuai kebijakan sendiri                           |
| `src/data/posts.json`    | Artikel blog pertama (atau biarkan `published: false`)         |
| `src/components/brand.jsx`, `public/favicon.svg`, `public/og-image.svg` | Logo final (opsional) |
| Admin › Produk / Portofolio | Isi produk & studi kasus, gambar, status Tayang             |

### 2.4 Commit ke Git

Sebagian besar pekerjaan di `anddev-web` **belum di-commit** (cek `git status`). Commit dulu sebelum mengubah apa pun
lagi, supaya ada titik kembali bila ada yang rusak.

### 2.5 ~~Sambungkan Netlify ke Git~~ (selesai 1 Des 2026; nomor diganti 3 Des 2026)

`anddev-web` (Netlify) dan `api-anddev` (Railway) sudah deploy otomatis setiap push. Variabel `VITE_*` diisi di
dashboard Netlify (nilai di sana mengalahkan `.env.production`).

---

## 3. Backlog fitur

Ukuran: **S** < setengah hari · **M** 1–2 hari · **L** > 2 hari. Kolom "Backend" = perlu perubahan di `api-anddev`.

### 3.1 Portofolio & produk

| Fitur | Kenapa | Backend | Ukuran |
| ----- | ------ | ------- | ------ |
| **Rebuild otomatis saat studi kasus diterbitkan** | Preview link WhatsApp/Facebook (`/proyek/{slug}`) baru benar setelah build ulang. Backend memanggil Netlify Build Hook saat portofolio/produk berubah status ke `published` | ya (panggil hook, simpan URL hook di `.env`) | S |
| **Galeri beberapa gambar per studi kasus** | Satu screenshot kurang meyakinkan untuk sistem besar | ya (kolom `gallery` JSON atau tabel `portfolio_images`) | M |
| **Filter tag di `/proyek`** | Calon klien bisa menyaring "Dashboard", "Bot", dst. Data `tags` sudah ada | tidak | S |
| **Field `demo_url` untuk produk** | Tombol "Coba demo" di `/produk` hilang saat pindah ke API | ya (kolom + validasi) | S |
| **Demo live read-only** CRM Omni / AbsenBot | Bukti paling kuat untuk calon klien | aplikasi terpisah | L |
| **Hapus gambar lama di Cloudinary** | Gambar yang diganti/dihapus menumpuk (sesuai catatan README-API) | ya (simpan `public_id`, hapus via Admin API Cloudinary) | M |
| **Urutkan dengan drag & drop** di Admin Produk/Portofolio | Mengganti angka "Urutan" satu per satu merepotkan | ya (endpoint `PATCH .../reorder`) | M |
| **Hubungkan studi kasus ↔ produk secara eksplisit** | Sekarang tombol "Studi kasus" di `/produk` hanya muncul bila slug sama persis | ya (kolom `portfolio_id` di produk) | S |

### 3.2 Konten dari admin (bukan file)

Saat ini sebagian konten masih di file statis sehingga perlu build ulang untuk mengubahnya.

| Fitur | Sekarang | Backend | Ukuran |
| ----- | -------- | ------- | ------ |
| **Kontak publik dari Pengaturan** (WA, email, jam respon) | Diambil dari `.env`/`site.js`; Pengaturan › Bisnis di admin hanya dipakai invoice & notifikasi | ya (`GET /public/settings` hanya field aman) | S |
| **Testimoni** dari admin | Array `TESTIMONIALS` di `content.js` (kosong, bagian tersembunyi) | ya (resource `testimonials`, pola sama dengan produk) | M |
| **Blog** dari admin | `src/data/posts.json` | ya (resource `posts`, editor Markdown, prerender ambil dari API seperti portofolio) | L |
| **Harga paket Layanan** dari admin | `PLANS[].price` di `services.js` | ya (bisa masuk Pengaturan) | S |

### 3.3 Admin & operasional

| Fitur | Catatan | Backend | Ukuran |
| ----- | ------- | ------- | ------ |
| **Log aktivitas di dashboard** | `recent_activity` dari API selalu `[]` (cadangan) | ya | M |
| **Notifikasi WhatsApp inquiry** | Variabel `WA_TOKEN` dkk. sudah ada di `.env.example` backend; perlu akun WhatsApp Cloud API + template disetujui Meta | konfigurasi | S |
| **Kirim invoice ke email klien** + PDF dari server | Sekarang cetak lewat browser (`/admin/invoices/:id/print`) | ya | M |
| **Tandai invoice lunas dari portal / bukti transfer** | Klien unggah bukti bayar di portal | ya | M |
| **Lupa kata sandi admin** | Saat ini hanya bisa direset lewat server | ya | S |
| **Hapus inquiry spam massal** | Hapus satu per satu | ya (bulk delete) | S |

### 3.4 SEO, performa, kualitas

| Pekerjaan | Catatan | Ukuran |
| --------- | ------- | ------ |
| **Domain sendiri** | Setelah aktif: ubah `VITE_SITE_URL`, tambah domain (`https://and-dev.my.id`, `https://www.and-dev.my.id`) ke `FRONTEND_URL` (CORS) di Railway **sebelum merge/deploy**, lalu build ulang | S |
| **Google Search Console** | Daftarkan domain, kirim `/sitemap.xml` | S |
| **Analytics** | Isi `VITE_PLAUSIBLE_DOMAIN` atau `VITE_GA_ID` (tidak aktif di `/admin` & `/portal`) | S |
| **Kecilkan bundle awal** | `index-*.js` ±600 KB (peringatan Vite > 500 KB). Pecah `recharts`/`motion` ke chunk admin, cek dengan `npx vite-bundle-visualizer` | M |
| **Lighthouse > 90** | Jalankan setelah gambar asli terpasang | S |
| **Content-Security-Policy** | Tambah di `public/_headers`; izinkan API Railway, `res.cloudinary.com`, `api.cloudinary.com`, analytics | S |
| **Test otomatis frontend** | Belum ada. Mulai dari Vitest untuk `src/lib` & `services`, lalu Playwright untuk alur login → CRUD → upload | M |
| **Uji perangkat nyata** | Chrome, Safari iOS, Firefox, Android | S |

---

## 4. Cara menambah fitur (pola yang dipakai)

Produk dan Portofolio dibangun dengan pola yang sama. Ikuti urutan ini untuk resource baru (mis. testimoni).

**Backend (`api-anddev`)**

1. Migration, model, enum status bila perlu, `*Request` (validasi), `*Resource` (bentuk JSON), controller admin
   (`apiResource`) + controller publik (hanya `published`).
2. Daftarkan rute di `routes/api.php` dan rate limit di `AppServiceProvider`.
3. Test feature, lalu tulis bagiannya di `README-API.md`.
4. Deploy: push ke repo yang terhubung Railway. Seeder data awal dijalankan manual (`railway run ... db:seed --class=...`).

**Frontend (`anddev-web`)**

1. Salin bagian baru `README-API.md` dari backend ke repo ini (nomor bagian ikut digeser).
2. `src/services/index.js`: daftar field yang boleh dikirim (`*_FIELDS`) + service admin & publik.
3. Admin: halaman daftar + form di `src/pages/admin/`, rute di `src/router.jsx`, menu di `src/layouts/AdminLayout.jsx`.
   Pakai `FormField`, `applyServerErrors`, `attempt`, `ConfirmDelete` dari `src/components/admin/kit.jsx`, dan
   `ImageField` untuk gambar.
4. Publik: panggil service lewat `useFetch` (atau hook bersama seperti `usePortfolios`), tampilkan loading, error +
   "Coba lagi", dan keadaan kosong.
5. Bila halaman punya URL sendiri, tambahkan ke `scripts/prerender.mjs` agar meta/Open Graph & sitemap ikut dibuat.
6. `npm run lint` dan `npm run build` harus lolos.

**Aturan yang sudah disepakati**

- Kontrak API hanya ada satu: `README-API.md`. Field baru = ubah backend, README, lalu frontend.
- Teks kosong dari API berupa `""`, bukan `null`; uang berupa integer rupiah; status konten `draft`/`published`.
- Pesan untuk pengguna berbahasa Indonesia dan boleh ditampilkan apa adanya.
- Tidak ada lagi mode demo/mock: `VITE_API_URL` wajib. Untuk coba-coba, arahkan `.env.local` ke API lokal
  (`http://api-anddev.test/api/v1`) supaya data production tidak berubah.

---

## 5. Deploy

**Frontend**: push ke `main` → Netlify menjalankan `npm run build` (termasuk prerender) lalu deploy. Sebelum push:

```bash
npm run lint && npm run build   # cek baris "prerender: … (N studi kasus dari API)"
```

Perubahan data di admin (mis. studi kasus baru Tayang) **tidak** memicu build, jadi preview link `/proyek/{slug}`
baru muncul setelah push berikutnya atau "Trigger deploy" manual di Netlify (lihat backlog 3.1, build hook).

Tab lama yang masih terbuka akan reload sendiri saat membuka halaman yang chunk-nya sudah berganti.

**Backend**: push ke repo `api-anddev` yang terhubung Railway. Pre-deploy menjalankan `migrate --force` +
`db:seed --force` (hanya admin & pengaturan default; `PortfolioSeeder`/`DemoSeeder` tidak ikut).

**Variabel penting**

| Tempat             | Variabel                                                                 |
| ------------------ | ------------------------------------------------------------------------ |
| `.env.production`  | `VITE_API_URL`, `VITE_SITE_URL`, `VITE_WA_NUMBER`, `VITE_CONTACT_EMAIL`, analytics |
| Railway `api-anddev` | `FRONTEND_URL` (CORS, pisah koma), `APP_URL`, `CLOUDINARY_*`, `AWS_*` (Bucket), mail, `WA_*` |

---

## 6. Peta file penting

```text
anddev-web/
  README-API.md                     kontrak API (§13 Produk, §14 Portofolio + upload gambar)
  README-NEXT.md                    dokumen ini
  .env.production                   URL API & situs untuk build
  netlify.toml, public/_redirects, public/_headers   konfigurasi Netlify
  scripts/prerender.mjs             meta per halaman + sitemap, ambil portofolio dari API
  src/lib/api.js                    fetch, token, error, timeout
  src/lib/image.js                  ukuran gambar Cloudinary (kartu, thumbnail, Open Graph)
  src/services/index.js             SEMUA panggilan API
  src/hooks/use-fetch.js            state data + refresh berkala
  src/hooks/use-portfolios.js       daftar studi kasus bersama (Beranda, /proyek, /produk)
  src/components/admin/kit.jsx      komponen form/tabel admin, attempt(), applyServerErrors()
  src/components/admin/image-field.jsx   upload gambar Cloudinary
  src/components/route-error.jsx    halaman error + reload otomatis setelah deploy
  src/components/site/primitives.jsx     <Text>, filled(), TodoHint (sembunyikan TODO di production)
  src/pages/                        halaman publik
  src/pages/admin/                  halaman admin
  src/config/site.js, src/data/     konten statis (kontak, layanan, FAQ, tentang, blog)
```
