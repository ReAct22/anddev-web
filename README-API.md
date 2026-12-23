# AndDev API: dokumentasi untuk frontend

Kontrak lengkap API backend (Laravel 13 + Sanctum) yang dipakai `anddev-web`. Semua endpoint, payload, dan bentuk
respons di bawah sudah diimplementasikan dan diuji (`php artisan test`, 53 test).

Frontend memakai API ini lewat `src/services/index.js`. `VITE_API_URL` wajib diisi (mode demo/mock sudah dihapus).

---

## Daftar isi

1. [Menyambungkan frontend](#1-menyambungkan-frontend)
2. [Konvensi](#2-konvensi)
3. [Error](#3-error)
4. [Enum](#4-enum)
5. [Ringkasan endpoint](#5-ringkasan-endpoint)
6. [Auth](#6-auth)
7. [Publik: form kontak & portal klien](#7-publik-form-kontak--portal-klien)
8. [Dashboard](#8-dashboard)
9. [Inquiry](#9-inquiry)
10. [Klien](#10-klien)
11. [Proyek & file](#11-proyek--file)
12. [Invoice](#12-invoice)
13. [Produk](#13-produk)
14. [Portofolio (studi kasus)](#14-portofolio-studi-kasus)
15. [Landing page](#15-landing-page)
16. [Pengaturan](#16-pengaturan)
17. [CRM](#17-crm)
18. [Sosmed & iklan](#18-sosmed--iklan)
19. [Rate limit](#19-rate-limit)
20. [Catatan perilaku API](#20-catatan-perilaku-api)
21. [Checklist uji dari UI](#21-checklist-uji-dari-ui)

---

## 1. Menyambungkan frontend

Di `anddev-web`, buat `.env.local`:

```dotenv
# Produksi (Railway)
VITE_API_URL=https://api-anddev-production.up.railway.app/api/v1

# Lokal (Laragon, folder api-anddev → http://api-anddev.test)
# VITE_API_URL=http://api-anddev.test/api/v1
```

Lalu `npm run dev` dan buka `http://localhost:5173/admin`. Bila `VITE_API_URL` kosong, setiap request menampilkan
pesan "VITE_API_URL belum diisi".

Syarat di sisi API:

- `FRONTEND_URL` di `.env` API berisi origin frontend (CORS). Beberapa origin dipisah koma:
  `FRONTEND_URL=http://localhost:5173,https://anddev.id`
- Akun admin sudah dibuat (`php artisan db:seed`, memakai `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- Data contoh untuk uji lokal (jangan di produksi): `php artisan db:seed --class=DemoSeeder`
  (termasuk portal demo `/portal/demo-kopinusa`).

---

## 2. Konvensi

| Hal           | Aturan                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| Base URL      | `{APP_URL}/api/v1`                                                                                         |
| Header        | Selalu `Accept: application/json`. Body JSON (`Content-Type: application/json`), kecuali unggah file      |
| Auth          | `Authorization: Bearer {token}` untuk `/auth/me`, `/auth/logout`, dan semua `/admin/*`                     |
| Waktu         | `created_at`, `updated_at`: ISO 8601 zona WIB, mis. `2026-11-30T09:00:00+07:00`                            |
| Tanggal       | `start_date`, `due_date`, `issue_date`: `YYYY-MM-DD`                                                       |
| Uang          | Integer rupiah tanpa desimal, mis. `1500000`                                                               |
| Boolean       | `true`/`false` di JSON. Di multipart kirim `"1"`/`"0"`                                                     |
| Teks kosong   | Field teks opsional dikirim balik sebagai `""` (bukan `null`), kecuali yang disebut khusus                 |
| Kirim kosong  | Mengirim `""` untuk field opsional = mengosongkan field itu                                                |
| Hapus         | `204 No Content` tanpa body                                                                                |
| Update        | `PUT` dan `PATCH` sama-sama menerima **payload parsial**: field yang tidak dikirim tidak diubah            |

### Bentuk respons

Satu item:

```json
{ "data": { "id": 1, "name": "..." } }
```

Daftar (paginasi). Frontend membaca `data` dan `meta`:

```json
{
  "data": [{ "id": 1 }],
  "links": { "first": "...?page=1", "last": "...?page=3", "prev": null, "next": "...?page=2" },
  "meta": { "current_page": 1, "last_page": 3, "per_page": 10, "total": 24, "from": 1, "to": 10, "path": "...", "links": [] }
}
```

### Query daftar (semua endpoint index admin)

| Param      | Contoh        | Keterangan                                                                        |
| ---------- | ------------- | --------------------------------------------------------------------------------- |
| `search`   | `budi`        | Cari teks (kolom per resource, lihat tiap bagian). Tidak peka huruf besar/kecil    |
| `status`   | `active`      | Filter nilai enum status                                                          |
| `page`     | `2`           | Halaman, mulai 1                                                                  |
| `per_page` | `10`          | Default 10, maksimal 100 (nilai lebih besar dipotong ke 100)                      |
| `sort`     | `-created_at` | Nama kolom, awalan `-` = menurun. Default `-created_at`. Kolom di luar whitelist → 422 |

Parameter kosong (`search=`) diabaikan, sama seperti `toQuery()` di `src/lib/api.js`.

---

## 3. Error

Semua error berupa JSON dengan `message` berbahasa Indonesia yang boleh ditampilkan apa adanya.

| Status | Kapan                                     | Body                                                                     |
| ------ | ----------------------------------------- | ------------------------------------------------------------------------ |
| 401    | Token tidak ada / salah / kedaluwarsa     | `{ "message": "Unauthenticated." }` → frontend hapus token, ke login     |
| 403    | Login tapi tidak punya akses              | `{ "message": "Akun Anda tidak punya akses ke bagian ini." }`            |
| 403    | Signed URL file kedaluwarsa               | `{ "message": "Tautan unduhan sudah kedaluwarsa. ..." }`                 |
| 404    | Data / token portal tidak ada             | `{ "message": "Data tidak ditemukan." }`                                 |
| 405    | Method salah                              | `{ "message": "Metode request tidak didukung untuk alamat ini." }`       |
| 422    | Validasi                                  | `{ "message": "...", "errors": { "field": ["pesan"] } }`                 |
| 429    | Rate limit                                | `{ "message": "Terlalu banyak permintaan." }` + header `Retry-After`     |
| 500    | Error server                              | `{ "message": "Server Error" }` (detail hanya saat `APP_DEBUG=true`)     |

### Validasi (422)

```json
{
  "message": "Format email belum benar. (dan 1 kesalahan lain)",
  "errors": {
    "email": ["Format email belum benar."],
    "phone": ["Isi minimal nomor telepon atau email."]
  }
}
```

- Kunci `errors` = nama field di payload, jadi bisa langsung ditempel ke input (`ApiError.errors`).
- Field bersarang memakai titik: `items.0.qty`, `milestones.1.title`, `business.whatsapp`.
- `message` = pesan error pertama, ditambah "(dan N kesalahan lain)" bila lebih dari satu. Untuk toast,
  lebih rapi menampilkan `Object.values(errors)[0][0]`.

---

## 4. Enum

Nilai harus persis sama (huruf kecil/besar berpengaruh). Label tampilan tetap di frontend (`src/lib/constants.js`).

| Enum                       | Nilai                                                                   |
| -------------------------- | ----------------------------------------------------------------------- |
| Layanan `service`          | `website`, `sistem-informasi`, `integrasi-api`, `konsultasi`, `game`, `lainnya` |
| Paket `package`            | `Basic`, `Pro`, `Custom`, atau kosong                                   |
| Kanal `channel` (inquiry)  | `wa`, `email`                                                           |
| Status inquiry             | `new`, `contacted`, `converted`, `archived`                             |
| Status klien               | `lead`, `active`, `completed`, `inactive`                               |
| Sumber klien `source`      | `website`, `whatsapp`, `referral`, `social`, `marketplace`, `other`     |
| Status proyek              | `planning`, `in_progress`, `review`, `completed`, `on_hold`             |
| Status invoice             | `draft`, `sent`, `paid`, `overdue`, `cancelled`                         |
| Status produk & portofolio | `draft`, `published`                                                    |

---

## 5. Ringkasan endpoint

Semua path di bawah `/api/v1`.

| Method           | Path                                  | Auth  | Dipakai di (`src/services/index.js`)      |
| ---------------- | ------------------------------------- | ----- | ----------------------------------------- |
| POST             | `/auth/login`                         | -     | `authService.login`                       |
| GET              | `/auth/me`                            | ✓     | `authService.me`                          |
| POST             | `/auth/logout`                        | ✓     | `authService.logout`                      |
| PUT              | `/auth/profile`, `/auth/password`     | ✓     | `authService.updateProfile/updatePassword` |
| POST             | `/public/inquiries`                   | -     | `publicService.submitInquiry`             |
| GET              | `/public/portal/{token}`              | -     | `publicService.portal`                    |
| GET              | `/public/products`                    | -     | `publicService.products`                  |
| GET              | `/public/portfolios`                  | -     | `publicService.portfolios`, prerender     |
| GET              | `/public/portfolios/{slug}`           | -     | `publicService.portfolio`                 |
| GET              | `/public/landing-pages/{slug}`        | -     | `publicService.landingPage`               |
| GET              | `/public/landing-previews/{token}`    | -     | `publicService.landingPreview`            |
| POST             | `/public/landing-pages/{slug}/leads`  | -     | `publicService.submitLead`                |
| GET              | `/files/{id}/download?signature=…`    | signed| URL `files[].url` (jangan disusun sendiri) |
| GET/POST         | `/admin/users`                        | admin | `userService.list/create`                 |
| GET/PUT/DELETE   | `/admin/users/{id}`                   | admin | `userService.get/update/remove`           |
| GET              | `/admin/dashboard`                    | ✓     | `dashboardService.stats`                  |
| GET              | `/admin/inquiries`                    | ✓     | `inquiryService.list`                     |
| GET/PATCH/DELETE | `/admin/inquiries/{id}`               | ✓     | `inquiryService.get/update/remove`        |
| POST             | `/admin/inquiries/{id}/convert`       | ✓     | `inquiryService.convert`                  |
| GET/POST         | `/admin/clients`                      | ✓     | `clientService.list/create/options`       |
| GET/PUT/DELETE   | `/admin/clients/{id}`                 | ✓     | `clientService.get/update/remove`         |
| GET/POST         | `/admin/projects`                     | ✓     | `projectService.list/create`              |
| GET/PUT/DELETE   | `/admin/projects/{id}`                | ✓     | `projectService.get/update/remove`        |
| POST             | `/admin/projects/{id}/files`          | ✓     | `projectService.uploadFile`               |
| PATCH/DELETE     | `/admin/projects/{id}/files/{fileId}` | ✓     | `projectService.updateFile/deleteFile`    |
| POST             | `/admin/projects/{id}/portal-token`   | ✓     | `projectService.regeneratePortal`         |
| GET/POST         | `/admin/invoices`                     | ✓     | `invoiceService.list/create`              |
| GET/PUT/DELETE   | `/admin/invoices/{id}`                | ✓     | `invoiceService.get/update/remove`        |
| GET/POST         | `/admin/products`                     | ✓     | `productService.list/create`              |
| GET/PUT/DELETE   | `/admin/products/{id}`                | ✓     | `productService.get/update/remove`        |
| GET/POST         | `/admin/portfolios`                   | ✓     | `portfolioService.list/create`            |
| GET/PUT/DELETE   | `/admin/portfolios/{id}`              | ✓     | `portfolioService.get/update/remove`      |
| GET/POST         | `/admin/landing-pages`                | ✓     | `landingPageService.list/create`          |
| GET/PUT/DELETE   | `/admin/landing-pages/{id}`           | ✓     | `landingPageService.get/update/remove`    |
| POST/DELETE      | `/admin/landing-pages/{id}/publish`   | ✓     | `landingPageService.publish/unpublish`    |
| POST             | `/admin/media/signature`              | ✓     | `mediaService.uploadImage` (Cloudinary)   |
| GET/PUT          | `/admin/settings`                     | ✓     | `settingService.get/update`               |

Tambahan: `GET /up` (health check, 200) dan `GET /api/v1` (`{ "name": "AndDev API", "version": "v1" }`).

---

## 6. Auth

Token Sanctum (Bearer), bukan cookie, jadi frontend dan API boleh beda domain. Token berlaku 7 hari
(`SANCTUM_EXPIRATION`, menit). Setelah kedaluwarsa API membalas 401 dan frontend kembali ke halaman login.

### POST `/auth/login`

```json
{ "email": "admin@anddev.test", "password": "rahasia", "device_name": "web" }
```

`device_name` opsional (default `web`). **200**:

```json
{
  "token": "1|xxxxxxxxxxxxxxxxxxxxxxxx",
  "user": { "id": 1, "name": "Andrean Ahmad Fauzi", "email": "admin@anddev.test", "role": "admin" }
}
```

> Respons login **tidak** dibungkus `data` (sesuai `authService.login` yang membaca `res.token`).

Gagal (email atau sandi salah, sengaja pesan yang sama): **422**

```json
{ "message": "Email atau kata sandi salah.", "errors": { "email": ["Email atau kata sandi salah."] } }
```

Sandi benar tapi akunnya nonaktif: **422** `"Akun ini dinonaktifkan. Hubungi admin."`

Rate limit: 5 percobaan/menit per email + IP → 429.

### GET `/auth/me`

```json
{
  "data": {
    "id": 1, "name": "Andrean Ahmad Fauzi", "email": "admin@anddev.test", "role": "admin",
    "permissions": ["inquiries", "crm", "…"], "is_active": true, "last_login_at": "2026-12-23T09:00:00+07:00", "created_at": "…"
  }
}
```

`permissions` = modul yang bisa dibuka (admin: semuanya). `user` di respons login bentuknya sama.

### POST `/auth/logout`

Menghapus token yang sedang dipakai. **204**.

### PUT `/auth/profile`

`{ "name", "email" }`, boleh sebagian. Mengubah akun sendiri. Membalas bentuk `/auth/me`.

### PUT `/auth/password`

`{ "current_password", "password", "password_confirmation" }`, minimal 8 karakter. **204**. Token di perangkat lain dihapus,
token yang sedang dipakai tetap berlaku.

### Akun & hak akses

- `role: "admin"` membuka semua modul dan satu-satunya yang bisa mengelola akun.
- `role: "staff"` hanya membuka modul di `permissions`. Aksesnya penuh di modul itu (lihat, tambah, ubah, hapus).
- Modul: `inquiries`, `crm`, `clients`, `projects`, `invoices`, `planner`, `portfolios`, `game-sites`, `products`,
  `landing-pages`, `promo`, `studio`, `translations`, `settings` (termasuk `/admin/integrations`).
- Tanpa akses → **403**. Hak akses dibaca di setiap permintaan, jadi perubahan langsung berlaku.

| Method | Path | Keterangan |
| ------ | ---- | ---------- |
| GET | `/admin/users` | `?search=&role=&page=&per_page=`, urut nama |
| POST | `/admin/users` | `name`, `email`, `role`, `permissions[]`, `is_active`, `password` (wajib, 8 sampai 72 karakter) |
| GET / PUT | `/admin/users/{id}` | PUT boleh sebagian. `password` kosong = tidak diganti |
| DELETE | `/admin/users/{id}` | 204 |

- Mengganti kata sandi, menonaktifkan, atau menghapus akun mengeluarkan orang itu dari semua perangkat.
- Akun sendiri tidak bisa diubah atau dihapus di sini (422), dan harus selalu ada minimal satu admin aktif.

Beberapa endpoint tetap bisa dibaca modul lain, dengan data yang dikurangi:

| Endpoint | Untuk akses | Yang dikirim |
| -------- | ----------- | ------------ |
| GET `/admin/clients` | `projects`, `invoices` | `id`, `name`, `company` |
| GET `/admin/clients/{id}` | `invoices` | `id`, `name`, `company`, `email` |
| GET `/admin/projects`, `/admin/projects/{id}` | `invoices` | `id`, `title`, `client_id` |
| GET `/admin/settings` | `invoices` | `business`, `invoice` |
| GET `/admin/dashboard` | semua akun | hanya angka dari modul yang bisa dibuka |

"Jadikan klien" di inquiry dan CRM juga butuh akses `clients`. `/admin/media/signature` mengikuti modul foldernya.

---

## 7. Publik: form kontak & portal klien

### POST `/public/inquiries`

Dikirim dari `src/pages/Contact.jsx`, tanpa token.

```json
{
  "name": "Budi Santoso",
  "contact": "0812-0000-0001",
  "service": "website",
  "package": "Basic",
  "message": "Butuh landing page untuk usaha katering.",
  "channel": "wa",
  "company_website": ""
}
```

| Field             | Aturan                                                                         |
| ----------------- | ------------------------------------------------------------------------------ |
| `name`            | wajib, 2–100 karakter                                                          |
| `contact`         | wajib, 6–150; nomor (`/^[\d\s+()-]{8,}$/`) **atau** email                      |
| `service`         | wajib, enum layanan                                                            |
| `package`         | opsional, enum paket atau `""`                                                 |
| `message`         | wajib, 10–5000 karakter                                                        |
| `channel`         | opsional, `wa` / `email` (tombol yang ditekan pengunjung)                      |
| `company_website` | **honeypot**: input tersembunyi, harus kosong                                  |

**201** (hanya tiga field ini, tidak ada data lain):

```json
{ "data": { "id": 7, "status": "new", "created_at": "2026-11-30T09:00:00+07:00" } }
```

- Bila `company_website` terisi, API tetap membalas 201 (palsu) tanpa menyimpan, supaya bot tidak tahu.
- Notifikasi email/WhatsApp ke admin berjalan di antrian, sesuai **Pengaturan › Notifikasi**. Kegagalan notifikasi
  tidak memengaruhi respons, jadi frontend boleh tidak menunggu respons ini (pengunjung langsung ke WhatsApp).
- Contoh pesan 422: `errors.contact = ["Isi nomor WhatsApp atau email yang valid."]`.
- Rate limit: 5/menit dan 30/hari per IP.

### GET `/public/portal/{token}`

Dipakai `src/pages/Portal.jsx`, tanpa login. Hanya field yang aman untuk klien:

```json
{
  "data": {
    "title": "Company Profile Kopi Nusa",
    "client_name": "Kopi Nusa",
    "status": "in_progress",
    "progress": 60,
    "start_date": "2026-11-20",
    "due_date": "2026-12-14",
    "description": "Website 5 halaman dengan katalog menu.",
    "url": "https://staging.kopinusa.example",
    "milestones": [{ "title": "Desain disetujui", "done": true }],
    "files": [{ "id": 3, "name": "mockup.pdf", "size": 204800, "url": "https://…signed" }],
    "invoices": [{ "number": "INV-2026-0002", "status": "sent", "due_date": "2026-12-09", "total": 1500000 }],
    "updated_at": "2026-11-30T09:00:00+07:00"
  }
}
```

- `url` = `null` bila "Tampilkan ke klien" mati atau URL kosong.
- `files` hanya yang `visible_to_client = true`; `url` berlaku 30 menit (lihat [11.3](#113-url-file)).
- `invoices` hanya milik proyek ini dengan status **selain** `draft`.
- Tidak pernah memuat `budget`, catatan klien, `portal_token`, email/telepon klien.
- Token salah, token lama (sudah diganti), atau proyek sudah dihapus → **404**. Rate limit 30/menit per IP.

---

## 8. Dashboard

### GET `/admin/dashboard`

```json
{
  "data": {
    "inquiries_new": 1,
    "projects_active": 3,
    "projects_completed": 1,
    "clients_total": 6,
    "invoices_unpaid": 1,
    "inquiries_per_month": [
      { "month": "2026-06", "inquiries": 0 },
      { "month": "2026-07", "inquiries": 0 },
      { "month": "2026-08", "inquiries": 0 },
      { "month": "2026-09", "inquiries": 0 },
      { "month": "2026-10", "inquiries": 0 },
      { "month": "2026-11", "inquiries": 6 }
    ],
    "recent_inquiries": [{ "id": 6, "name": "Budi Santoso", "…": "InquiryResource" }],
    "recent_activity": []
  }
}
```

| Field                 | Definisi                                                                              |
| --------------------- | ------------------------------------------------------------------------------------- |
| `inquiries_new`       | inquiry status `new`                                                                  |
| `projects_active`     | proyek status `planning`, `in_progress`, `review`                                     |
| `projects_completed`  | proyek status `completed`                                                             |
| `clients_total`       | semua klien yang belum dihapus                                                        |
| `invoices_unpaid`     | invoice status `sent` atau `overdue`                                                  |
| `inquiries_per_month` | selalu 6 item: 5 bulan lalu + bulan ini (paling akhir), bulan kosong = `0`, zona WIB  |
| `recent_inquiries`    | 5 inquiry terbaru, bentuk [InquiryResource](#inquiryresource)                         |
| `recent_activity`     | cadangan untuk log aktivitas, saat ini selalu `[]`                                    |

---

## 9. Inquiry

### GET `/admin/inquiries`

`search` di `name`, `contact`, `message`. Filter `status`.
Sort: `created_at`, `updated_at`, `name`, `status`, `service`.

#### InquiryResource

```json
{
  "id": 6,
  "name": "Budi Santoso",
  "contact": "0812-0000-0001",
  "service": "website",
  "package": "Basic",
  "message": "Butuh landing page untuk usaha katering.",
  "channel": "wa",
  "source": "website",
  "status": "new",
  "client_id": null,
  "created_at": "2026-11-30T08:00:00+07:00",
  "updated_at": "2026-11-30T08:00:00+07:00"
}
```

`landing_page` = `{ "id", "name" }` bila pesan datang dari form landing page (§15), selain itu `null`. `package` = `""` bila tidak dipilih. `channel` bisa `null` untuk inquiry lama.

### GET `/admin/inquiries/{id}` → `{ "data": InquiryResource }`

### PATCH `/admin/inquiries/{id}`

```json
{ "status": "contacted" }
```

- Boleh `new`, `contacted`, `archived`. **`converted` ditolak (422)**: pakai endpoint convert.
- Inquiry yang sudah `converted` tidak bisa diubah statusnya lagi (422).

### DELETE `/admin/inquiries/{id}` → 204 (hapus permanen)

### POST `/admin/inquiries/{id}/convert`

Tanpa body. Membuat klien baru dari inquiry, lalu inquiry menjadi `status=converted` + `client_id`.
**201** → `{ "data": ClientResource }` (frontend langsung membuka form ubah klien itu).

Pemetaan: `contact` berisi `@` → `email`, selain itu → `phone`; `service` disalin; `source = website`;
`status = lead`; `notes` = isi pesan. Sudah pernah dikonversi → **422** (`errors.status`).

---

## 10. Klien

### GET `/admin/clients`

`search` di `name`, `company`, `email`, `phone`. Filter `status`.
Sort: `created_at`, `updated_at`, `name`, `company`, `status`.

**Mode dropdown**: `?per_page=100&fields=id,name,company` → hanya kolom itu, tetap dengan `links`/`meta`:

```json
{ "data": [{ "id": 3, "name": "Kopi Nusa", "company": "Kopi Nusa" }], "links": {}, "meta": { "total": 6 } }
```

Kolom yang boleh diminta: `id`, `name`, `company`, `email`, `phone`, `status`, `service`. Pada mode ini nilai kosong
berupa `null` (bukan `""`).

#### ClientResource

```json
{
  "id": 2,
  "name": "Sari Wulandari",
  "company": "CV Sari Logistik",
  "email": "sari@contoh.test",
  "phone": "0812-0000-0002",
  "service": "sistem-informasi",
  "source": "website",
  "website": "https://sari-logistik.example",
  "status": "active",
  "notes": "",
  "created_at": "2026-11-29T09:00:00+07:00",
  "updated_at": "2026-11-29T09:00:00+07:00"
}
```

### POST `/admin/clients` (201) · PUT `/admin/clients/{id}` (200)

Payload = field ClientResource tanpa `id` dan timestamp. PUT boleh parsial.

| Field     | Aturan                                                                                   |
| --------- | ---------------------------------------------------------------------------------------- |
| `name`    | wajib, 2–100                                                                             |
| `company` | opsional, maks 100                                                                       |
| `email`   | opsional, email valid, maks 150                                                          |
| `phone`   | opsional, maks 30                                                                        |
| —         | minimal salah satu `email`/`phone` terisi → `errors.phone = ["Isi minimal nomor telepon atau email."]` |
| `service` | wajib, enum layanan                                                                      |
| `source`  | wajib, enum sumber                                                                       |
| `website` | opsional, URL `http://` / `https://`                                                     |
| `status`  | wajib, enum status klien                                                                 |
| `notes`   | opsional, maks 5000. **Catatan internal**, tidak pernah tampil di portal                 |

### DELETE `/admin/clients/{id}` → 204

Soft delete. Proyek dan invoice klien itu tetap ada; field `client`-nya menjadi `null` (tampilkan "Tanpa klien").

---

## 11. Proyek & file

### GET `/admin/projects`

`search` di `title`, `description`. Filter `status` dan `client_id`.
Sort: `created_at`, `updated_at`, `title`, `status`, `progress`, `start_date`, `due_date`.
Di daftar, `files` tidak disertakan (hanya di detail).

#### ProjectResource

```json
{
  "id": 1,
  "client_id": 3,
  "client": { "id": 3, "name": "Kopi Nusa", "company": "Kopi Nusa" },
  "title": "Company Profile Kopi Nusa",
  "service": "website",
  "status": "in_progress",
  "progress": 60,
  "start_date": "2026-11-20",
  "due_date": "2026-12-14",
  "budget": 0,
  "url": "https://staging.kopinusa.example",
  "url_visible": true,
  "description": "Website 5 halaman dengan katalog menu.",
  "milestones": [{ "title": "Desain disetujui", "done": true }],
  "portal_token": "k3j2…(40 karakter)",
  "files": [
    {
      "id": 3,
      "name": "mockup.pdf",
      "size": 204800,
      "mime": "application/pdf",
      "url": "https://…signed",
      "visible_to_client": false,
      "created_at": "2026-11-30T09:00:00+07:00"
    }
  ],
  "created_at": "2026-11-20T09:00:00+07:00",
  "updated_at": "2026-11-30T09:00:00+07:00"
}
```

- `client` = `null` bila klien sudah dihapus.
- `url` dan `description` = `""` bila kosong; tanggal boleh `null`.
- Tautan portal klien di frontend: `${window.location.origin}/portal/${portal_token}`.

### GET `/admin/projects/{id}` → `{ "data": ProjectResource }` (dengan `files`)

### POST `/admin/projects` (201) · PUT `/admin/projects/{id}` (200)

| Field                | Aturan                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `title`              | wajib, 3–150                                                                                    |
| `client_id`          | wajib, klien yang ada (belum dihapus)                                                           |
| `service`            | wajib, enum layanan                                                                             |
| `status`             | wajib, enum status proyek                                                                       |
| `progress`           | wajib, integer 0–100                                                                            |
| `start_date`         | opsional, tanggal                                                                               |
| `due_date`           | opsional, tanggal, tidak boleh sebelum `start_date`                                             |
| `budget`             | opsional, integer ≥ 0 (default 0). Hanya untuk admin                                            |
| `url`                | opsional, URL `http://` / `https://`                                                            |
| `url_visible`        | boolean; tidak boleh `true` bila `url` kosong → `"Isi URL proyek dulu sebelum ditampilkan ke klien."` |
| `description`        | opsional, maks 5000 (tampil di portal)                                                          |
| `milestones`         | array (maks 100); tiap item `{ "title": string ≤150 wajib, "done": boolean }`                   |

- `portal_token` dibuat server saat create; nilai dari payload diabaikan.
- **Update parsial**: centang tahapan cukup mengirim `PUT { "milestones": [...] }`. Aturan lintas field
  (`due_date ≥ start_date`, `url_visible` butuh `url`) memperhitungkan nilai yang sudah tersimpan.

### DELETE `/admin/projects/{id}` → 204

Soft delete. Portal proyek itu langsung 404.

### POST `/admin/projects/{id}/portal-token`

Tanpa body. Token baru dibuat, **tautan lama langsung mati**. → `{ "data": ProjectResource }`.

### 11.1 POST `/admin/projects/{id}/files` (multipart)

| Field               | Aturan                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `file`              | wajib, maks **20 MB**, ekstensi `pdf png jpg jpeg webp gif zip doc docx xls xlsx ppt pptx txt fig psd ai` |
| `visible_to_client` | `"1"` / `"0"` (default `"0"`)                                                                  |

Jangan set header `Content-Type` sendiri; biarkan browser mengisi boundary (sudah begitu di `src/lib/api.js`).

```js
const fd = new FormData()
fd.append("file", file)
fd.append("visible_to_client", "0")
await api.post(`/admin/projects/${id}/files`, fd)
```

**201** → `{ "data": FileResource }` (bentuk item `files[]` di atas). Contoh error:
`errors.file = ["Ukuran file maksimal 20 MB."]`.

### 11.2 PATCH / DELETE `/admin/projects/{id}/files/{fileId}`

- PATCH `{ "visible_to_client": true }` → `{ "data": FileResource }` (saklar "Klien").
- DELETE → 204, file fisik ikut dihapus.
- File milik proyek lain → 404.

### 11.3 URL file

`files[].url` adalah **signed URL berumur 30 menit** (`FILE_URL_TTL`). Bentuknya tergantung storage:

- Lokal: `{APP_URL}/api/v1/files/{id}/download?expires=…&signature=…`
- Produksi (bucket S3/Railway): presigned URL bucket.

Pakai apa adanya sebagai `href` (tanpa header Authorization). Setelah kedaluwarsa link membalas 403; cukup muat ulang
detail proyek / portal untuk mendapatkan URL baru. Jangan menyimpan URL ini di localStorage.

---

## 12. Invoice

### GET `/admin/invoices`

`search` di `number`, `notes`. Filter `status`, `client_id`, `project_id`.
Sort: `created_at`, `updated_at`, `number`, `status`, `issue_date`, `due_date`.

#### InvoiceResource

```json
{
  "id": 2,
  "number": "INV-2026-0002",
  "client_id": 3,
  "project_id": 1,
  "client": { "id": 3, "name": "Kopi Nusa", "company": "Kopi Nusa" },
  "issue_date": "2026-11-25",
  "due_date": "2026-12-09",
  "status": "sent",
  "items": [{ "description": "Uang muka 50%", "qty": 1, "price": 1500000 }],
  "total": 1500000,
  "notes": "",
  "created_at": "2026-11-25T09:00:00+07:00",
  "updated_at": "2026-11-25T09:00:00+07:00"
}
```

Versi cetak (`/admin/invoices/:id/print`) memakai `GET /admin/invoices/{id}` + `GET /admin/settings` (data rekening).

### POST `/admin/invoices` (201) · PUT `/admin/invoices/{id}` (200)

| Field                 | Aturan                                                         |
| --------------------- | -------------------------------------------------------------- |
| `client_id`           | wajib, klien yang ada                                          |
| `project_id`          | opsional, proyek yang ada **dan milik `client_id` yang sama**  |
| `issue_date`          | wajib, tanggal                                                 |
| `due_date`            | wajib, tanggal, tidak boleh sebelum `issue_date`               |
| `status`              | wajib, enum status invoice                                     |
| `notes`               | opsional, maks 2000 (tercetak di invoice)                      |
| `items`               | wajib, 1–100 item                                              |
| `items.*.description` | wajib, maks 255                                                |
| `items.*.qty`         | wajib, integer ≥ 1                                             |
| `items.*.price`       | wajib, integer ≥ 0 (rupiah)                                    |

- `number` dibuat server saat create: `{prefix}-{tahun}-{urutan 4 digit}`, mis. `INV-2026-0003`. Prefix dari
  **Pengaturan › Invoice**, urutan reset tiap tahun dan tidak pernah dipakai ulang. `number` dari payload diabaikan.
- `total` selalu dihitung server (`Σ qty × price`); `total` dari payload diabaikan.
- PUT dengan `items` = semua item lama diganti. PUT tanpa `items` (mis. hanya `{ "status": "paid" }`) tidak menyentuh item.
- Invoice `sent` yang lewat `due_date` otomatis menjadi `overdue` (scheduler harian 00.10 WIB).

### DELETE `/admin/invoices/{id}` → 204 (soft delete)

---

## 13. Produk

Dipakai halaman publik `/produk` (`src/pages/Products.jsx`) dan Admin › Produk (`src/pages/admin/Products.jsx`,
`ProductForm.jsx`).

### GET `/public/products` (tanpa login)

Katalog untuk halaman publik. **Hanya produk berstatus `published`**, urut `sort_order` naik lalu `name`.
Paginasi sama seperti daftar admin (`page`, `per_page` default 10 maks 100). Opsional `search` di `name` dan `summary`.
Frontend memanggil `?per_page=100` (`publicService.products`). Rate limit 60/menit per IP.

### GET `/admin/products`

`search` di `name`, `slug`, `summary`. Filter `status`.
Sort: `created_at`, `updated_at`, `name`, `price`, `status`, `sort_order` (admin memakai `sort=sort_order`).

#### ProductResource

```json
{
  "id": 1,
  "name": "Paket Website Company Profile",
  "slug": "paket-website-company-profile",
  "summary": "Website 5 halaman, siap online dalam 7 hari",
  "description": "",
  "price": 1500000,
  "image_url": "https://contoh.test/produk.png",
  "status": "published",
  "sort_order": 1,
  "created_at": "2026-11-30T09:00:00+07:00",
  "updated_at": "2026-11-30T09:00:00+07:00"
}
```

`summary`, `description`, `image_url` = `""` bila kosong. Frontend: `price = 0` tampil "hubungi kami untuk penawaran";
baris `description` yang diawali `- ` tampil sebagai checklist fitur, baris lain sebagai paragraf.

### GET `/admin/products/{id}` → `{ "data": ProductResource }`

### POST `/admin/products` (201) · PUT/PATCH `/admin/products/{id}` (200)

Payload = field ProductResource tanpa `id` dan timestamp. PUT/PATCH boleh parsial.

| Field         | Aturan                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------- |
| `name`        | wajib, 2–150                                                                                    |
| `slug`        | opsional, huruf kecil/angka/tanda hubung, unik, maks 160. Kosong saat buat → dibuat otomatis dari `name` (ditambah `-2`, `-3` bila bentrok). Tidak ikut berubah saat `name` diubah |
| `summary`     | opsional, maks 255                                                                              |
| `description` | opsional, maks 10000                                                                            |
| `price`       | wajib, integer rupiah ≥ 0                                                                       |
| `image_url`   | opsional, URL `http://` / `https://`                                                            |
| `status`      | wajib, `draft` atau `published`                                                                 |
| `sort_order`  | opsional, integer 0–65535, default 0 (kecil tampil duluan)                                     |

Frontend tidak mengirim `slug` bila input slug kosong.

### DELETE `/admin/products/{id}` → 204 (hapus permanen)

---

## 14. Portofolio (studi kasus)

Studi kasus untuk halaman `/proyek`, `/proyek/:slug`, bagian Proyek di Beranda, dan tombol "Studi kasus" di `/produk`
(slug portofolio = slug produk). Dikelola di Admin › Portofolio (`src/pages/admin/Portfolios.jsx`, `PortfolioForm.jsx`). **Terpisah dari Proyek** (§11): proyek klien tetap privat (budget, data klien,
`portal_token` tidak pernah keluar lewat endpoint publik). Status memakai nilai yang sama dengan produk: `draft`/`published`.

### GET `/public/portfolios` (tanpa login)

Hanya yang `published`, urut `sort_order` naik lalu `title`. Paginasi standar (`per_page` default 10, maks 100);
untuk halaman `/proyek`, Beranda, dan prerender pakai `?per_page=100`. Opsional `search` di `title`, `headline`, `summary`.

### GET `/public/portfolios/{slug}` (tanpa login)

`{ "data": PortfolioResource }`. Slug tidak ada **atau masih draf** → 404 `{ "message": "Data tidak ditemukan." }`.

Rate limit kedua endpoint publik: 120/menit per IP (prerender saat build memanggil detail satu per satu).

### GET `/admin/portfolios`

`search` di `title`, `slug`, `headline`, `summary`, `type`. Filter `status`.
Sort: `created_at`, `updated_at`, `title`, `status`, `sort_order`.

#### PortfolioResource

Nama field mengikuti `src/data/projects.json` dengan dua perubahan: `image` → `image_url`, `demoUrl` → `demo_url`,
dan `published: true/false` → `status: "published"/"draft"`.

```json
{
  "id": 1,
  "slug": "telephony",
  "title": "Telephony",
  "headline": "Telephony: dashboard yang merangkum aktivitas panggilan.",
  "summary": "…",
  "type": "Dashboard web",
  "role": "Developer (frontend + backend)",
  "duration": "3 bulan",
  "image_url": "/img/projects/telephony.png",
  "tags": ["Dashboard", "Telephony"],
  "stack": ["Laravel", "PHP", "JavaScript"],
  "problem": "…",
  "solution": "…",
  "result": "…",
  "demo_url": "",
  "cta": "Butuh dashboard atau sistem serupa?",
  "status": "published",
  "sort_order": 1,
  "created_at": "2026-12-01T09:00:00+07:00",
  "updated_at": "2026-12-01T09:00:00+07:00"
}
```

Teks kosong dikirim `""`, `tags`/`stack` kosong dikirim `[]`. Frontend: field kosong tidak ditampilkan; form admin
mengetik `tags`/`stack` dipisah koma lalu mengirimnya sebagai array. `scripts/prerender.mjs` memanggil
`GET /public/portfolios?per_page=100` saat `npm run build` untuk meta/Open Graph tiap `/proyek/{slug}`, jadi studi kasus
baru baru punya preview link setelah build & deploy ulang frontend.

### GET `/admin/portfolios/{id}` → `{ "data": PortfolioResource }`

### POST `/admin/portfolios` (201) · PUT/PATCH `/admin/portfolios/{id}` (200)

Payload = field PortfolioResource tanpa `id` dan timestamp. PUT/PATCH boleh parsial.

| Field                            | Aturan                                                                                   |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| `title`                          | wajib, 2–150                                                                             |
| `slug`                           | opsional, huruf kecil/angka/tanda hubung, unik, maks 160. Kosong saat buat → otomatis dari `title`. Tidak ikut berubah saat `title` diubah |
| `headline`                       | opsional, maks 255                                                                       |
| `summary`                        | opsional, maks 500                                                                       |
| `type`, `duration`               | opsional, maks 100                                                                       |
| `role`                           | opsional, maks 150                                                                       |
| `image_url`                      | opsional, URL `http(s)://…` **atau** path situs yang diawali `/` (mis. `/img/projects/a.png`) |
| `tags`                           | opsional, array teks (maks 20, tiap item maks 50). Spasi dirapikan, item kosong & duplikat dibuang |
| `stack`                          | opsional, array teks (maks 30, tiap item maks 50), dirapikan seperti `tags`              |
| `problem`, `solution`, `result`  | opsional, maks 10000                                                                     |
| `demo_url`                       | opsional, URL `http://` / `https://`                                                     |
| `cta`                            | opsional, maks 255                                                                       |
| `status`                         | wajib, `draft` atau `published`                                                          |
| `sort_order`                     | opsional, integer 0–65535, default 0 (kecil tampil duluan)                              |

### DELETE `/admin/portfolios/{id}` → 204 (hapus permanen)

### Impor awal dari `projects.json`

`database/seeders/data/portfolios.json` adalah salinan `anddev-web/src/data/projects.json`. Jalankan sekali:

```sh
php artisan db:seed --class=PortfolioSeeder
```

Slug yang sudah ada dilewati (aman diulang, tidak menimpa editan admin). `published: false` masuk sebagai `draft`.
Seeder ini tidak ikut `db:seed` biasa yang jalan tiap deploy.

### Upload gambar produk & portofolio (Cloudinary)

File **tidak lewat API**. Browser admin mengunggah langsung ke Cloudinary; API hanya memberi signature.

#### POST `/admin/media/signature`

Body: `{ "folder": "products" }`. Folder yang diterima: `products`, `portfolios`, `studio`, `landing-pages`.

```json
{
  "data": {
    "upload_url": "https://api.cloudinary.com/v1_1/<cloud_name>/image/upload",
    "cloud_name": "<cloud_name>",
    "api_key": "743…",
    "params": { "folder": "anddev/products", "timestamp": "1764550000", "upload_preset": "anddev" },
    "signature": "a1b2c3…"
  }
}
```

- Server belum diisi variabel Cloudinary → 503 `{ "message": "Upload gambar belum dikonfigurasi di server." }`.
- Signature berlaku ±1 jam; minta baru untuk setiap upload.
- `params` dikirim apa adanya. Jangan menambah parameter lain ke form Cloudinary, karena signature-nya jadi tidak cocok (401 dari Cloudinary).

Contoh di frontend:

```js
async function uploadImage(file, folder) {
  const { data } = await api.post('/admin/media/signature', { folder })   // 'products' | 'portfolios'

  const form = new FormData()
  form.append('file', file)
  form.append('api_key', data.api_key)
  form.append('signature', data.signature)
  Object.entries(data.params).forEach(([k, v]) => form.append(k, v))

  const res = await fetch(data.upload_url, { method: 'POST', body: form })   // langsung ke Cloudinary, tanpa token API
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message ?? 'Upload gagal')

  return json.secure_url   // simpan sebagai image_url lewat POST/PATCH produk atau portofolio
}
```

Validasi ukuran & tipe di browser sebelum upload (mis. `image/jpeg|png|webp`, maks 5 MB). Untuk tampilan, sisipkan
transformasi ke URL: `…/image/upload/f_auto,q_auto,w_800/…`. Gambar yang diganti tidak otomatis terhapus di Cloudinary.

**Di frontend** sudah dipakai lewat `mediaService.uploadImage(file, folder, { onProgress })` (`src/services/index.js`) dan
komponen `ImageField` (`src/components/admin/image-field.jsx`) di form Produk & Portofolio: tombol Unggah, drag & drop,
progres, pratinjau, hapus, dan input URL manual. Validasi browser: JPG/PNG/WebP/GIF, maks 5 MB. Tombol Simpan
dinonaktifkan selama unggahan berjalan. Tampilan memakai `src/lib/image.js`: `w_800` (kartu produk), `w_1280` (cover
studi kasus), thumbnail admin `w_160,h_100,c_fill`, dan Open Graph `w_1200,h_630,c_fill` (juga di `scripts/prerender.mjs`).

---

## 15. Landing page

Halaman satu layar yang disusun dengan blok di Admin › Landing Page Builder. Pesan dari formnya masuk ke Pesan Masuk
(inquiry). Berbeda dari `/admin/game-sites` (unggah ZIP/HTML game).

Dua versi isi disimpan terpisah: `draft` (yang sedang disusun) dan versi tayang. Pengunjung hanya melihat versi tayang,
jadi simpan otomatis di editor tidak mengubah halaman yang sedang dilihat orang sampai ditayangkan lagi.

### GET `/admin/landing-pages`

Urut dari yang terakhir diubah, dengan paginasi (`page`, `per_page`). Tiap item ditambah `inquiries_count`.

```json
{
  "id": 1,
  "name": "Jasa website",
  "slug": "jasa-website",
  "service": "website",
  "draft": { "root": { "props": {} }, "content": [], "zones": {} },
  "is_published": true,
  "has_unpublished_changes": false,
  "preview_token": "…40 karakter…",
  "inquiries_count": 3,
  "published_at": "2026-12-13T09:00:00+07:00",
  "created_at": "…",
  "updated_at": "…"
}
```

### GET `/admin/landing-pages/{id}` → `{ "data": … }` (tanpa `inquiries_count`)

### POST `/admin/landing-pages` (201) · PUT/PATCH `/admin/landing-pages/{id}` (200, boleh sebagian field)

| Field     | Aturan                                                                                          |
| --------- | ----------------------------------------------------------------------------------------------- |
| `name`    | wajib, 2 sampai 100 karakter                                                                    |
| `slug`    | opsional, huruf kecil/angka/tanda hubung, maks 80, unik. Kosong saat membuat = dari `name`      |
| `service` | wajib, enum layanan. Dicatat pada setiap pesan dari halaman ini                                 |
| `draft`   | wajib, **teks JSON** (`JSON.stringify(data)`), maks 500 KB, punya `root` (objek) dan `content` (array) |

`draft` dikirim sebagai teks karena middleware Laravel mengubah `""` menjadi `null` di dalam objek. Respons tetap berupa objek.

### POST `/admin/landing-pages/{id}/publish` · DELETE `/admin/landing-pages/{id}/publish`

POST menyalin `draft` ke versi tayang. DELETE menarik halaman dari publik. Keduanya 200 dengan data halaman.

### DELETE `/admin/landing-pages/{id}` → 204 (hapus permanen)

Pesan yang sudah masuk tetap ada, hanya `landing_page`-nya menjadi `null`.

### GET `/public/landing-pages/{slug}` · GET `/public/landing-previews/{token}` (tanpa login)

`{ "data": { "name": "…", "slug": "…", "content": { …data editor… } } }`. Yang pertama hanya untuk halaman tayang (selain
itu 404), yang kedua selalu menampilkan draf terbaru.

### POST `/public/landing-pages/{slug}/leads` (tanpa login, 201)

Body `name`, `contact`, `message` (opsional, maks 2000), `company_website` (honeypot). Aturan `name`/`contact`, bentuk
respons, notifikasi, dan rate limit sama dengan `POST /public/inquiries`. Halaman yang tidak tayang → 404.

---

## 16. Pengaturan

### GET `/admin/settings`

```json
{
  "data": {
    "profile": { "name": "Andrean Ahmad Fauzi", "email": "admin@anddev.test" },
    "business": { "whatsapp": "", "email": "", "response_hours": "", "address": "" },
    "invoice": { "bank_name": "", "bank_account": "", "bank_holder": "", "prefix": "INV" },
    "notifications": { "email_on_inquiry": true, "wa_on_inquiry": false, "weekly_report": false }
  }
}
```

`profile` = nama & email akun yang sedang login. UI memakai `PUT /auth/profile` untuk mengubahnya.

### PUT `/admin/settings`

Payload bentuk yang sama; boleh hanya sebagian grup/field. Membalas data terbaru (bentuk GET).

| Field                         | Aturan                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `profile.name`                | 2–100. Mengubah nama user admin                                                  |
| `profile.email`               | email unik. Mengubah email login admin                                           |
| `business.whatsapp`           | kosong atau `^62\d{8,13}$` → `"Nomor WhatsApp harus diawali 62, contoh 6281234567890."` |
| `business.email`              | kosong atau email. **Tujuan notifikasi inquiry & laporan mingguan**              |
| `business.response_hours`     | teks, maks 100                                                                   |
| `business.address`            | teks, maks 500                                                                   |
| `invoice.bank_*`              | teks                                                                             |
| `invoice.prefix`              | huruf/angka, maks 10, disimpan huruf besar                                       |
| `notifications.*`             | boolean                                                                          |

Kunci error memakai titik, mis. `errors["business.whatsapp"]`.

### Sambungan WhatsApp API dan Google Translate

| Method | Path | Keterangan |
| ------ | ---- | ---------- |
| GET | `/admin/integrations` | `{ whatsapp, translate }`. Semua endpoint simpan/hapus di bawah membalas bentuk yang sama |
| PUT / DELETE | `/admin/integrations/whatsapp` | `token`, `app_secret`, `phone_number_id`, `business_account_id`, `verify_token`, `admin_number`, `template`, `language`, `api_version` |
| POST | `/admin/integrations/whatsapp/test` | Cek ke Meta tanpa mengirim pesan: `{ phone, name }`. Ditolak → 422 `errors.whatsapp` |
| PUT | `/admin/integrations/translate` | `google_api_key`, `enabled` |
| POST | `/admin/integrations/translate/test` | `{ source, text }`. Ditolak → 422 `errors.google_api_key` |

- `token`, `app_secret`, dan `google_api_key` tidak pernah dikirim balik. Gantinya `token_set` (boolean) dan `token_hint`
  (4 huruf terakhir), begitu juga dua lainnya. Dikirim kosong = tidak diubah.
- Disimpan terenkripsi dengan `APP_KEY`. Bila `APP_KEY` berganti, isi ulang dari Pengaturan. `APP_KEY` service `api` dan `worker` harus sama.
- Yang belum diisi di Pengaturan memakai `.env` (`WA_*`, `GOOGLE_TRANSLATE_API_KEY`).

### Terjemahan situs utama

Kuncinya teks Indonesia itu sendiri. Bila teks Indonesianya diubah, terjemahannya perlu dibuat lagi.

| Method | Path | Keterangan |
| ------ | ---- | ---------- |
| GET | `/public/translations` | Tanpa login: `{ "data": { "Kontak": "Contact" } }`. `{}` selama `enabled` mati |
| GET | `/admin/translations` | `[{ source, text, is_manual }]` |
| POST | `/admin/translations/auto` | `{ texts: [maks 50], force? }`. Membalas baris yang baru dibuat; yang sudah ada dilewati kecuali `force` |
| PUT | `/admin/translations` | `{ source, text }` menyimpan koreksi. `text` kosong menghapus |

---

## 17. CRM

Dipakai admin untuk membalas dan mem-follow up calon klien. Setiap inquiry baru (form website dan landing page) otomatis
menjadi kontak; nomor atau email yang sama digabung ke satu kontak.

`stage`: `new`, `discussion`, `proposal`, `won`, `lost`. `source` dan `service` memakai enum yang sama dengan klien.

| Method | Path | Keterangan |
| ------ | ---- | ---------- |
| GET | `/admin/crm/summary` | `{ unanswered, follow_up_due, whatsapp_ready }` |
| GET | `/admin/crm/contacts` | `?search=&stage=&unanswered=1&follow_up=1&page=&per_page=`. Urut pesan terbaru; `follow_up=1` urut tanggal dan menyertakan `latest_note` |
| POST | `/admin/crm/contacts` | `{ name, phone, email, service, source, stage, value, follow_up_on }`. Minimal `phone` atau `email` |
| GET / PATCH / DELETE | `/admin/crm/contacts/{id}` | PATCH boleh parsial. DELETE ikut menghapus percakapan dan catatan, tidak menghapus inquiry atau klien |
| POST | `/admin/crm/contacts/{id}/read` | 204, `unread_count` menjadi 0 |
| POST | `/admin/crm/contacts/{id}/messages` | Lihat di bawah |
| POST | `/admin/crm/contacts/{id}/notes` | `{ body }` |
| DELETE | `/admin/crm/contacts/{id}/notes/{note}` | 204 |
| POST | `/admin/crm/contacts/{id}/convert` | Membuat klien, mengembalikan `ClientResource`. Inquiry terkait menjadi `converted`. Sudah punya klien → 422 |
| GET | `/admin/crm/templates` | Template WhatsApp yang disetujui Meta: `[{ name, language, body, has_name }]`. Belum tersambung → 422 |

Detail kontak (GET satu, POST, PATCH, messages, notes):

```json
{
  "data": {
    "id": 1, "name": "Budi", "phone": "6281200000001", "email": "", "service": "website", "source": "website",
    "stage": "discussion", "value": 2500000, "follow_up_on": "2026-12-30", "unread_count": 0, "client_id": null,
    "last_message_at": "2026-12-23T10:00:00+07:00", "reply_until": "2026-12-24T10:00:00+07:00",
    "created_at": "2026-12-23T09:00:00+07:00",
    "messages": [{ "id": 1, "direction": "in", "type": "form", "body": "…", "status": null, "error": null, "sent_at": "…" }],
    "notes": [{ "id": 1, "body": "…", "created_at": "…" }]
  }
}
```

- `phone` disimpan sebagai angka dengan kode negara. `0812-…` dan `+62 812…` dianggap sama.
- `messages` berisi 200 pesan terakhir. Di daftar, `messages` dan `notes` diganti `last_message`.
- `type`: `form`, `text`, `template`, `manual`. `status` pesan keluar lewat WhatsApp: `sent`, `delivered`, `read`, `failed`.
- `reply_until`: batas 24 jam dari pesan WhatsApp terakhir orang itu. Lewat dari itu WhatsApp hanya menerima template.

### POST `/admin/crm/contacts/{id}/messages`

```json
{ "via": "whatsapp", "body": "Halo" }
{ "via": "whatsapp", "template": "tanya_kabar" }
{ "via": "manual", "direction": "out", "body": "Dikirim dari aplikasi WhatsApp" }
```

`manual` hanya mencatat (`direction` `in` atau `out`). Balasan pertama mengubah `stage` `new` → `discussion` dan inquiry
`new` → `contacted`. Bila Meta menolak → 422 berisi alasannya dan tidak ada pesan yang dicatat.

### Webhook `/webhooks/whatsapp`

GET untuk verifikasi alamat, POST untuk pesan dan status. Tanpa token admin; diamankan verify token dan tanda
tangan `X-Hub-Signature-256` dari app secret. Foto, suara, dan dokumen dicatat sebagai keterangan, filenya tidak diunduh.

Chat langsung dari CRM aktif bila access token, Phone number ID, app secret, dan verify token terisi di Pengaturan › WhatsApp API
(§16) atau `.env`. WhatsApp Business Account ID diperlukan untuk daftar template. Langkahnya ada di README-RAILWAY.md repo API.

---

## 18. Sosmed & iklan

Kalender konten dan budget iklan untuk promosi AndDev sendiri. Posting dan angka iklan diisi manual, belum tersambung ke Meta
atau TikTok. `line`: `service`, `game`.

| Method | Path | Keterangan |
| ------ | ---- | ---------- |
| GET | `/admin/promo/posts?from=&to=` | Konten pada rentang tanggal, urut tanggal, maksimal 500 |
| GET | `/admin/promo/posts?open_until=` | Konten yang belum tayang sampai tanggal itu, termasuk yang terlewat |
| POST / PATCH / DELETE | `/admin/promo/posts[/{id}]` | `{ line, title, format, caption, status, scheduled_on }` |
| GET | `/admin/promo/campaigns` | `{ monthly_limit, campaigns: [...] }` |
| POST / PATCH / DELETE | `/admin/promo/campaigns[/{id}]` | `{ line, name, platform, starts_on, ends_on, budget, spent, results }` |
| PUT | `/admin/promo/limit` | `{ monthly_limit }`, boleh `null` |

- `format`: `instagram-feed`, `instagram-reels`, `instagram-story`, `facebook`, `tiktok`. `status`: `idea`, `draft`, `ready`, `published`.
- `platform`: `meta`, `tiktok`. `results` berarti lead untuk `service` dan kunjungan halaman game untuk `game`.

---

## 19. Rate limit

| Endpoint                  | Batas                         | Kunci        |
| ------------------------- | ----------------------------- | ------------ |
| `POST /auth/login`        | 5 / menit                     | email + IP   |
| `PUT /auth/password`      | 10 / menit                    | akun         |
| `POST /public/inquiries`  | 5 / menit dan 30 / hari       | IP           |
| `GET /public/portal/*`    | 30 / menit                    | IP           |
| `GET /public/products`    | 60 / menit                    | IP           |
| `GET /public/portfolios*` | 120 / menit                   | IP           |
| `GET /public/landing-pages/*` | 120 / menit               | IP           |
| `GET /public/landing-previews/*` | 30 / menit             | IP           |
| `POST /public/landing-pages/*/leads` | 5 / menit dan 30 / hari | IP        |
| `GET /files/*/download`   | 60 / menit                    | IP           |

Lewat batas → 429 dengan header `Retry-After` (detik).

---

## 20. Catatan perilaku API

- **Akun nonaktif** tidak bisa login dan tokennya langsung dihapus.
- **Token kedaluwarsa** setelah 7 hari → 401 → frontend otomatis ke login (sudah ditangani `src/lib/api.js`).
- **Nomor invoice** berurutan per tahun dari server.
- **URL file** berumur pendek (30 menit). Halaman detail proyek & portal memuat ulang otomatis tiap 25 menit.
- **Mode `fields`** pada daftar klien tetap mengembalikan `meta`. Frontend hanya membaca `data`,
  jadi aman.
- **Inquiry `package`** kosong dikirim sebagai `""`; field teks klien/proyek yang kosong juga `""`.
- **Dashboard `inquiries_per_month`** berisi angka asli.
- **Settings** juga menerima `PATCH` (sama dengan `PUT`).

---

## 21. Checklist uji dari UI

- [ ] Login benar masuk dashboard; salah menampilkan "Email atau kata sandi salah."; logout menghapus sesi
- [ ] Dashboard: 5 angka + grafik 6 bulan (bulan ini paling kanan) + 5 inquiry terbaru
- [ ] Kirim form `/kontak` → muncul di Admin › Inquiry status Baru; email notifikasi masuk
- [ ] Isi `company_website` lewat DevTools → respons 201 tapi tidak tersimpan
- [ ] Inquiry: ubah status; "Jadikan klien" membuka form klien yang sudah terisi; klik kedua ditolak
- [ ] Klien: cari, filter, paginasi, tambah, ubah, hapus; error 422 tampil di bawah input yang benar
- [ ] Proyek: tambah dengan klien, URL + "Tampilkan ke klien", tahapan; centang tahapan tersimpan
- [ ] Unggah file (drag & drop), saklar "Klien", unduh, hapus; file > 20 MB ditolak
- [ ] Portal `/portal/{token}`: hanya URL/file/invoice yang diizinkan; "Ganti tautan" mematikan tautan lama
- [ ] Invoice: nomor otomatis berurutan, total benar, versi cetak memuat rekening dari Pengaturan
- [ ] Produk: tambah (slug kosong → otomatis), ubah urutan, Tayang/Draf; `/produk` hanya menampilkan yang Tayang
- [ ] Unggah gambar di form Produk & Portofolio (drag & drop), tersimpan sebagai URL Cloudinary dan tampil di website
- [ ] Portofolio: tambah studi kasus, Tayang → muncul di Beranda, `/proyek`, dan `/proyek/{slug}`; Draf → detail 404
- [ ] CRM: kirim form `/kontak` → kontak muncul; balas dan catat; jadwalkan follow-up; jadikan klien
- [ ] Sosmed & iklan: tambah konten, geser tanggal di kalender, tandai tayang; tambah kampanye dan batas bulanan
- [ ] Pengaturan tersimpan dan terbaca ulang setelah refresh
- [ ] Akun & Akses: buat staf, masuk sebagai staf → hanya menu yang dicentang; nonaktifkan → langsung keluar
