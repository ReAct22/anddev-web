# AndDev API (Backend Laravel)

Panduan membangun backend untuk frontend `anddev-web`. Frontend **sudah selesai** dan saat ini berjalan dengan data
mock (localStorage). Begitu API di dokumen ini tersedia, cukup isi `VITE_API_URL` dan semua halaman otomatis memakai
backend. Tidak ada kode frontend yang perlu diubah selama kontrak di bawah diikuti.

> Sumber kebenaran di sisi frontend: [src/services/index.js](src/services/index.js) (path endpoint + payload),
> [src/lib/api.js](src/lib/api.js) (format request/error), [src/lib/constants.js](src/lib/constants.js) (enum),
> [src/mocks/seed.js](src/mocks/seed.js) (contoh bentuk data). Bila mengubah kontrak, ubah di sana juga.

---

## Daftar isi

1. [Stack & setup](#1-stack--setup)
2. [Konvensi API](#2-konvensi-api)
3. [Skema database](#3-skema-database)
4. [Enum](#4-enum)
5. [Endpoint](#5-endpoint)
6. [Aturan bisnis](#6-aturan-bisnis)
7. [Keamanan](#7-keamanan)
8. [Kerangka kode Laravel](#8-kerangka-kode-laravel)
9. [Menyambungkan ke frontend & checklist uji](#9-menyambungkan-ke-frontend--checklist-uji)
10. [Urutan pengerjaan yang disarankan](#10-urutan-pengerjaan-yang-disarankan)

---

## 1. Stack & setup

| Bagian    | Pilihan                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------- |
| Framework | Laravel 12+ (PHP 8.3+)                                                                            |
| Auth      | **Laravel Sanctum, token API** (Bearer). Bukan cookie SPA, supaya frontend & API bisa beda domain |
| Database  | MySQL 8 / MariaDB (Laragon)                                                                       |
| File      | `storage/app/public` (lokal) atau S3/R2 di produksi                                               |
| Antrian   | `database` queue untuk email & WhatsApp                                                           |
| Email     | SMTP / Resend / Mailgun                                                                           |

Proyek backend dibuat terpisah, misalnya `c:\laragon\www\anddev-api`:

```bash
composer create-project laravel/laravel anddev-api
cd anddev-api
php artisan install:api          # memasang Sanctum + routes/api.php
php artisan storage:link
php artisan queue:table && php artisan migrate
```

`.env` yang relevan:

```dotenv
APP_URL=http://anddev-api.test
FRONTEND_URL=http://localhost:5173          # dipakai CORS & tautan portal
DB_DATABASE=anddev
FILESYSTEM_DISK=public
QUEUE_CONNECTION=database
MAIL_MAILER=smtp
ADMIN_NOTIFY_EMAIL=email@domain.com
# Opsional: notifikasi WhatsApp Business API (Cloud API Meta)
WA_TOKEN=
WA_PHONE_NUMBER_ID=
WA_ADMIN_NUMBER=628xxxxxxxxxx
```

**CORS** (`config/cors.php`):

```php
'paths' => ['api/*'],
'allowed_origins' => [env('FRONTEND_URL')],   // tambahkan domain produksi
'allowed_headers' => ['Accept', 'Authorization', 'Content-Type'],
'supports_credentials' => false,               // token Bearer, bukan cookie
```

---

## 2. Konvensi API

- **Base URL**: `{APP_URL}/api/v1`. Frontend: `VITE_API_URL=http://anddev-api.test/api/v1`
- Semua request mengirim `Accept: application/json`. Body JSON, kecuali unggah file (`multipart/form-data`).
- Rute `/admin/*` dan `/auth/me`, `/auth/logout` memakai header `Authorization: Bearer {token}`.
- **Tanggal**: `created_at`/`updated_at` dalam ISO 8601 (`2026-11-30T09:00:00+07:00`, bawaan Laravel).
  Field tanggal saja (`start_date`, `due_date`, `issue_date`) dalam format `YYYY-MM-DD`.
- **Uang**: integer rupiah (tanpa desimal), mis. `1500000`.
- **Boolean**: `true`/`false` di JSON (cast di model). Pada multipart, `"1"`/`"0"`.

### Bentuk respons

Satu item (API Resource):

```json
{ "data": { "id": 1, "name": "..." } }
```

Daftar dengan paginasi (pakai `Resource::collection($query->paginate())`, frontend membaca `data` dan `meta`):

```json
{
  "data": [{ "id": 1 }],
  "links": { "first": "...", "last": "...", "prev": null, "next": "..." },
  "meta": { "current_page": 1, "last_page": 3, "per_page": 10, "total": 24 }
}
```

Hapus: `204 No Content`.

### Query daftar (semua endpoint index admin)

| Param      | Contoh        | Keterangan                                                                  |
| ---------- | ------------- | --------------------------------------------------------------------------- |
| `search`   | `budi`        | Cari teks (kolom per resource, lihat bagian 5)                              |
| `status`   | `active`      | Filter enum status                                                          |
| `page`     | `2`           | Halaman                                                                     |
| `per_page` | `10`          | Default 10, maksimal 100                                                    |
| `sort`     | `-created_at` | Nama kolom; awalan `-` = menurun. Default `-created_at`. Whitelist kolomnya |

### Error

| Status | Kapan                         | Body                                                                                          |
| ------ | ----------------------------- | --------------------------------------------------------------------------------------------- |
| 401    | Token tidak ada / kedaluwarsa | `{ "message": "Unauthenticated." }` → frontend menghapus token & ke halaman login             |
| 403    | Bukan admin                   | `{ "message": "..." }`                                                                        |
| 404    | Data tidak ada                | `{ "message": "Data tidak ditemukan." }`                                                      |
| 422    | Validasi                      | `{ "message": "...", "errors": { "email": ["Format email belum benar."] } }` (bawaan Laravel) |
| 429    | Rate limit                    | `{ "message": "Terlalu banyak permintaan." }`                                                 |

Pesan error ditampilkan apa adanya ke pengguna, jadi **tulis dalam Bahasa Indonesia** (`lang/id/validation.php`,
`APP_LOCALE=id`). Kunci `errors` harus sama dengan nama field di payload; frontend menempelkannya ke input yang sesuai.

---

## 3. Skema database

```
users ─┐
       └ (admin)

inquiries ──(client_id, nullable)──▶ clients ◀──(client_id)── projects ◀──(project_id)── project_files
                                       ▲                         ▲
                                       └──(client_id)── invoices ┘ (project_id, nullable)
                                                          └──▶ invoice_items
settings (1 baris, kolom JSON)
```

### `users`

Bawaan Laravel + kolom `role` (`string`, default `admin`). Buat admin lewat seeder.

### `inquiries`

| Kolom      | Tipe                  | Catatan                                         |
| ---------- | --------------------- | ----------------------------------------------- |
| id         | bigint PK             |                                                 |
| name       | string(100)           |                                                 |
| contact    | string(150)           | Nomor WA atau email, apa adanya dari form       |
| service    | string(30)            | Enum layanan                                    |
| package    | string(20) nullable   | `Basic` / `Pro` / `Custom` / kosong             |
| message    | text                  |                                                 |
| channel    | string(10)            | `wa` / `email` (tombol yang ditekan pengunjung) |
| source     | string(20)            | default `website`                               |
| status     | string(20)            | default `new`                                   |
| client_id  | FK nullable → clients | diisi saat dikonversi                           |
| ip_address | string(45) nullable   | untuk anti-spam, jangan dikirim di resource     |
| user_agent | string nullable       | idem                                            |
| timestamps |                       |                                                 |

### `clients`

| Kolom                   | Tipe                 | Catatan                                              |
| ----------------------- | -------------------- | ---------------------------------------------------- |
| id                      | bigint PK            |                                                      |
| name                    | string(100)          |                                                      |
| company                 | string(100) nullable |                                                      |
| email                   | string(150) nullable |                                                      |
| phone                   | string(30) nullable  | Minimal salah satu dari email/phone wajib            |
| service                 | string(30)           |                                                      |
| source                  | string(20)           | Enum sumber                                          |
| website                 | string nullable      | URL http/https                                       |
| status                  | string(20)           | default `lead`                                       |
| notes                   | text nullable        | Catatan internal, **jangan** pernah tampil di portal |
| timestamps, softDeletes |                      |                                                      |

### `projects`

| Kolom                   | Tipe                         | Catatan                                                      |
| ----------------------- | ---------------------------- | ------------------------------------------------------------ |
| id                      | bigint PK                    |                                                              |
| client_id               | FK → clients                 | `restrictOnDelete` atau `nullOnDelete` (lihat aturan bisnis) |
| title                   | string(150)                  |                                                              |
| service                 | string(30)                   |                                                              |
| status                  | string(20)                   | default `planning`                                           |
| progress                | unsignedTinyInteger          | 0–100                                                        |
| start_date, due_date    | date nullable                |                                                              |
| budget                  | unsignedBigInteger default 0 | Rupiah. Hanya admin                                          |
| url                     | string nullable              | Tautan staging/produksi                                      |
| url_visible             | boolean default false        | Tampilkan `url` di portal klien                              |
| description             | text nullable                | Tampil di portal                                             |
| milestones              | json                         | `[{ "title": "Desain disetujui", "done": true }]`            |
| portal_token            | string(64) unique            | Token acak untuk `/portal/{token}`                           |
| timestamps, softDeletes |                              |                                                              |

### `project_files`

| Kolom             | Tipe                           | Catatan                                  |
| ----------------- | ------------------------------ | ---------------------------------------- |
| id                | bigint PK                      |                                          |
| project_id        | FK → projects, cascadeOnDelete |                                          |
| name              | string                         | Nama asli file                           |
| path              | string                         | Path di disk (tidak dikirim ke frontend) |
| size              | unsignedBigInteger             | byte                                     |
| mime              | string(100)                    |                                          |
| visible_to_client | boolean default false          |                                          |
| timestamps        |                                |                                          |

Resource mengirim `url` (bukan `path`): untuk file privat pakai **temporary signed URL** (`Storage::temporaryUrl` atau
route download bertanda tangan), jangan URL publik permanen.

### `invoices` & `invoice_items`

| invoices                | Tipe                   | Catatan                             |
| ----------------------- | ---------------------- | ----------------------------------- |
| id                      | bigint PK              |                                     |
| number                  | string(30) unique      | Dibuat server, mis. `INV-2026-0001` |
| client_id               | FK → clients           |                                     |
| project_id              | FK nullable → projects |                                     |
| issue_date, due_date    | date                   |                                     |
| status                  | string(20)             | default `draft`                     |
| notes                   | text nullable          | Tercetak di invoice                 |
| timestamps, softDeletes |                        |                                     |

| invoice_items                                                                                                                   | Tipe |
| ------------------------------------------------------------------------------------------------------------------------------- | ---- |
| id, invoice_id (FK cascade), description string, qty unsignedInteger, price unsignedBigInteger, sort_order unsignedSmallInteger |

`total` **tidak disimpan**; dihitung `sum(qty * price)` di resource (atau kolom cache yang di-update saat simpan).

### `settings`

Satu baris saja, kolom JSON per grup (atau tabel key-value bila lebih suka):

| Kolom         | Isi default                                                                    |
| ------------- | ------------------------------------------------------------------------------ |
| profile       | `{ "name": "", "email": "" }` (sinkron dengan user admin)                      |
| business      | `{ "whatsapp": "", "email": "", "response_hours": "", "address": "" }`         |
| invoice       | `{ "bank_name": "", "bank_account": "", "bank_holder": "", "prefix": "INV" }`  |
| notifications | `{ "email_on_inquiry": true, "wa_on_inquiry": false, "weekly_report": false }` |

---

## 4. Enum

Harus sama persis dengan [src/lib/constants.js](src/lib/constants.js) dan [src/data/services.js](src/data/services.js).
Disarankan pakai PHP backed enum (`app/Enums/*.php`) + `Rule::enum()` di validasi.

| Enum                    | Nilai                                                                   |
| ----------------------- | ----------------------------------------------------------------------- |
| Layanan (`service`)     | `website`, `sistem-informasi`, `integrasi-api`, `konsultasi`, `lainnya` |
| Paket (`package`)       | `Basic`, `Pro`, `Custom` (atau kosong)                                  |
| Status inquiry          | `new`, `contacted`, `converted`, `archived`                             |
| Status klien            | `lead`, `active`, `completed`, `inactive`                               |
| Sumber klien (`source`) | `website`, `whatsapp`, `referral`, `social`, `marketplace`, `other`     |
| Status proyek           | `planning`, `in_progress`, `review`, `completed`, `on_hold`             |
| Status invoice          | `draft`, `sent`, `paid`, `overdue`, `cancelled`                         |

---

## 5. Endpoint

Ringkasan (semua di bawah `/api/v1`):

| Method           | Path                                  | Auth           | Dipakai di                 |
| ---------------- | ------------------------------------- | -------------- | -------------------------- |
| POST             | `/auth/login`                         | -              | Login admin                |
| GET              | `/auth/me`                            | ✓              | Cek sesi saat panel dibuka |
| POST             | `/auth/logout`                        | ✓              | Menu Keluar                |
| POST             | `/public/inquiries`                   | - (rate limit) | Form kontak website        |
| GET              | `/public/portal/{token}`              | - (rate limit) | Halaman `/portal/:token`   |
| GET              | `/admin/dashboard`                    | ✓              | Dashboard                  |
| GET              | `/admin/inquiries`                    | ✓              | Daftar inquiry             |
| GET/PATCH/DELETE | `/admin/inquiries/{id}`               | ✓              | Detail, ubah status, hapus |
| POST             | `/admin/inquiries/{id}/convert`       | ✓              | Tombol "Jadikan klien"     |
| GET/POST         | `/admin/clients`                      | ✓              | Daftar & tambah klien      |
| GET/PUT/DELETE   | `/admin/clients/{id}`                 | ✓              | Form ubah, hapus           |
| GET/POST         | `/admin/projects`                     | ✓              | Daftar & tambah proyek     |
| GET/PUT/DELETE   | `/admin/projects/{id}`                | ✓              | Detail, ubah, hapus        |
| POST             | `/admin/projects/{id}/files`          | ✓              | Unggah file                |
| PATCH/DELETE     | `/admin/projects/{id}/files/{fileId}` | ✓              | Saklar "Klien", hapus file |
| POST             | `/admin/projects/{id}/portal-token`   | ✓              | "Ganti tautan" portal      |
| GET/POST         | `/admin/invoices`                     | ✓              | Daftar & buat invoice      |
| GET/PUT/DELETE   | `/admin/invoices/{id}`                | ✓              | Ubah, versi cetak, hapus   |
| GET/PUT          | `/admin/settings`                     | ✓              | Pengaturan                 |

> **Update parsial**: frontend kadang mengirim sebagian field saja lewat PUT (mis. centang tahapan proyek hanya
> mengirim `{ "milestones": [...] }`). Gunakan aturan `sometimes` di FormRequest update agar PUT dan PATCH sama-sama
> menerima payload parsial.

### 5.1 Auth

**POST `/auth/login`**

```json
{ "email": "admin@anddev.test", "password": "rahasia", "device_name": "web" }
```

200:

```json
{
  "token": "1|xxxxxxxxxxxxxxxx",
  "user": { "id": 1, "name": "Andrean Ahmad Fauzi", "email": "admin@anddev.test", "role": "admin" }
}
```

Gagal: 422 `{ "message": "Email atau kata sandi salah.", "errors": { "email": ["Email atau kata sandi salah."] } }`.
Rate limit 5/menit per email+IP. Hanya user dengan `role = admin` yang boleh login.

**GET `/auth/me`** → `{ "data": { "id": 1, "name": "...", "email": "...", "role": "admin" } }`

**POST `/auth/logout`** → hapus token yang sedang dipakai (`$request->user()->currentAccessToken()->delete()`), 204.

### 5.2 Publik

**POST `/public/inquiries`**, dikirim dari [Contact.jsx](src/pages/Contact.jsx):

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

| Field           | Aturan                                                                        |
| --------------- | ----------------------------------------------------------------------------- |
| name            | required, string, 2–100                                                       |
| contact         | required, string, 6–150, nomor (`/^[\d\s+()-]{8,}$/`) atau email              |
| service         | required, enum layanan                                                        |
| package         | nullable, enum paket                                                          |
| message         | required, string, 10–5000                                                     |
| channel         | nullable, in:wa,email                                                         |
| company_website | **honeypot**: harus kosong. Bila terisi, kembalikan 201 palsu tanpa menyimpan |

201 → `{ "data": { "id": 7, "status": "new", "created_at": "..." } }`. Jangan kembalikan data lain.
Setelah tersimpan, kirim notifikasi (antrian) sesuai `settings.notifications`. Frontend tidak menunggu respons ini
(pengunjung langsung dibawa ke WhatsApp), jadi kegagalan di sini tidak boleh mengganggu pengunjung.

**GET `/public/portal/{token}`**, dipakai [Portal.jsx](src/pages/Portal.jsx). Hanya field yang aman untuk klien:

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
    "files": [{ "id": 3, "name": "mockup.pdf", "size": 204800, "url": "https://...signed" }],
    "invoices": [{ "number": "INV-2026-0002", "status": "sent", "due_date": "2026-12-09", "total": 1500000 }],
    "updated_at": "2026-11-30T09:00:00+07:00"
  }
}
```

- `url` = `null` bila `url_visible` false.
- `files` hanya yang `visible_to_client = true`.
- `invoices` hanya milik proyek ini dan status **bukan** `draft`.
- **Jangan** kirim `budget`, `notes` klien, `portal_token`, email/telepon klien.
- Token salah: 404. Rate limit 30/menit per IP.

### 5.3 Dashboard

**GET `/admin/dashboard`**

```json
{
  "data": {
    "inquiries_new": 1,
    "projects_active": 3,
    "projects_completed": 1,
    "clients_total": 6,
    "invoices_unpaid": 1,
    "inquiries_per_month": [
      { "month": "2026-06", "inquiries": 3 },
      { "month": "2026-11", "inquiries": 6 }
    ],
    "recent_inquiries": [{ "...": "InquiryResource, 5 terbaru" }],
    "recent_activity": []
  }
}
```

| Field               | Definisi                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| inquiries_new       | jumlah inquiry status `new`                                                                                                     |
| projects_active     | proyek status `planning`, `in_progress`, `review`                                                                               |
| projects_completed  | proyek status `completed`                                                                                                       |
| clients_total       | semua klien (tanpa yang soft-deleted)                                                                                           |
| invoices_unpaid     | invoice status `sent` atau `overdue`                                                                                            |
| inquiries_per_month | **6 bulan terakhir termasuk bulan ini**, urut naik, bulan tanpa data tetap ada dengan `0`. Hitung per zona waktu `Asia/Jakarta` |
| recent_activity     | cadangan untuk log aktivitas (boleh array kosong dulu)                                                                          |

### 5.4 Inquiry

**GET `/admin/inquiries`**: `search` di `name`, `contact`, `message`. Filter `status`.

InquiryResource:

```json
{
  "id": 6,
  "name": "Budi Santoso",
  "contact": "0812-0000-0001",
  "service": "website",
  "package": "Basic",
  "message": "...",
  "channel": "wa",
  "source": "website",
  "status": "new",
  "client_id": null,
  "created_at": "...",
  "updated_at": "..."
}
```

**PATCH `/admin/inquiries/{id}`** → `{ "status": "contacted" }`. Status `converted` hanya boleh lewat endpoint convert.

**POST `/admin/inquiries/{id}/convert`**: buat klien dari inquiry, lalu inquiry `status=converted` + `client_id`.
Kembalikan **ClientResource** klien baru (frontend langsung membuka form ubah klien itu).
Pemetaan: `contact` berisi `@` → `email`, selain itu → `phone`; `service` disalin; `source=website`;
`status=lead`; `notes` = isi pesan. Bila inquiry sudah `converted`, kembalikan 422.

### 5.5 Klien

**GET `/admin/clients`**: `search` di `name`, `company`, `email`, `phone`. Filter `status`.
Param tambahan `fields=id,name,company` (dipakai dropdown, `per_page=100`): kembalikan hanya kolom itu.

ClientResource:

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
  "created_at": "...",
  "updated_at": "..."
}
```

**POST / PUT** payload = field di atas tanpa `id`/timestamp.

| Field   | Aturan                                                                                      |
| ------- | ------------------------------------------------------------------------------------------- |
| name    | required, 2–100                                                                             |
| company | nullable, max 100                                                                           |
| email   | nullable, email, `required_without:phone`                                                   |
| phone   | nullable, max 30, `required_without:email` (pesan: "Isi minimal nomor telepon atau email.") |
| service | required, enum layanan                                                                      |
| source  | required, enum sumber                                                                       |
| website | nullable, url:http,https                                                                    |
| status  | required, enum status klien                                                                 |
| notes   | nullable, max 5000                                                                          |

**DELETE**: soft delete. Proyek terkait tidak ikut terhapus (tampil "Tanpa klien" bila relasi null).

### 5.6 Proyek

**GET `/admin/projects`**: `search` di `title`, `description`. Filter `status`, opsional `client_id`.
Eager load `client`.

ProjectResource:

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
  "description": "...",
  "milestones": [{ "title": "Desain disetujui", "done": true }],
  "portal_token": "k3j2...",
  "files": [
    { "id": 3, "name": "mockup.pdf", "size": 204800, "mime": "application/pdf", "url": "https://...signed", "visible_to_client": false, "created_at": "..." }
  ],
  "created_at": "...",
  "updated_at": "..."
}
```

(`files` cukup di endpoint `show`; di `index` boleh dihilangkan.)

| Field       | Aturan                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| title       | required, 3–150                                                                                       |
| client_id   | required, exists:clients,id                                                                           |
| service     | required, enum layanan                                                                                |
| status      | required, enum status proyek                                                                          |
| progress    | required, integer 0–100                                                                               |
| start_date  | nullable, date                                                                                        |
| due_date    | nullable, date, `after_or_equal:start_date`                                                           |
| budget      | nullable, integer ≥ 0                                                                                 |
| url         | nullable, url:http,https                                                                              |
| url_visible | boolean; **tidak boleh true bila `url` kosong** ("Isi URL proyek dulu sebelum ditampilkan ke klien.") |
| description | nullable, max 5000                                                                                    |
| milestones  | array; `milestones.*.title` required string max 150; `milestones.*.done` boolean                      |

Saat **create**, server membuat `portal_token` (`Str::random(40)`).

**POST `/admin/projects/{id}/files`** (multipart): `file` (required, `file`, max 20 MB = `max:20480`,
`mimes:pdf,png,jpg,jpeg,webp,gif,zip,doc,docx,xls,xlsx,ppt,pptx,txt,fig,psd,ai`), `visible_to_client` (`"1"`/`"0"`).
Simpan di `projects/{id}/` dengan nama acak; simpan nama asli di kolom `name`. 201 → `{ "data": FileResource }`.

**PATCH `/admin/projects/{id}/files/{fileId}`** → `{ "visible_to_client": true }`, kembalikan FileResource.

**DELETE `/admin/projects/{id}/files/{fileId}`** → hapus record + file fisik, 204. Pastikan file milik proyek itu
(scoped binding: `Route::scopeBindings()`).

**POST `/admin/projects/{id}/portal-token`** → buat token baru (token lama langsung tidak berlaku),
kembalikan ProjectResource.

### 5.7 Invoice

**GET `/admin/invoices`**: `search` di `number`, `notes`. Filter `status`. Eager load `client`.

InvoiceResource:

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
  "created_at": "...",
  "updated_at": "..."
}
```

| Field               | Aturan                                                                   |
| ------------------- | ------------------------------------------------------------------------ |
| client_id           | required, exists:clients,id                                              |
| project_id          | nullable, exists:projects,id, dan proyek itu milik `client_id` yang sama |
| issue_date          | required, date                                                           |
| due_date            | required, date, after_or_equal:issue_date                                |
| status              | required, enum status invoice                                            |
| notes               | nullable, max 2000                                                       |
| items               | required, array, min:1                                                   |
| items.*.description | required, max 255                                                        |
| items.*.qty         | required, integer ≥ 1                                                    |
| items.*.price       | required, integer ≥ 0                                                    |

- `number` dibuat server saat create: `{settings.invoice.prefix}-{tahun}-{urutan 4 digit}`, urutan reset tiap tahun.
  Buat dalam transaksi + `lockForUpdate` agar tidak dobel. Payload `number` dari klien diabaikan.
- Update: ganti semua item (hapus lalu insert ulang dalam transaksi).
- `total` selalu dihitung server.

### 5.8 Pengaturan

**GET `/admin/settings`** → `{ "data": { "profile": {...}, "business": {...}, "invoice": {...}, "notifications": {...} } }`
(bentuk lengkap di [bagian 3](#settings)).

**PUT `/admin/settings`** → payload dengan bentuk yang sama, kembalikan data terbaru.
Validasi: `business.email` email, `business.whatsapp` regex `^62\d{8,13}$`, `invoice.prefix` alfanumerik max 10,
`notifications.*` boolean. Mengubah `profile.email`/`profile.name` juga memperbarui user admin.

---

## 6. Aturan bisnis

1. **Inquiry → klien**: satu inquiry hanya bisa dikonversi sekali.
2. **Portal klien**: tanpa login, dilindungi token acak 40 karakter. Ganti token = tautan lama mati.
   Proyek yang soft-deleted → portal 404.
3. **URL proyek**: hanya tampil di portal bila `url_visible = true` dan `url` terisi.
4. **File**: default tidak terlihat klien. URL file di respons berupa signed URL berumur pendek (mis. 30 menit).
5. **Invoice**: status `draft` tidak tampil di portal. Opsional: scheduler harian
   (`php artisan schedule`) yang menandai `sent` lewat jatuh tempo menjadi `overdue`.
6. **Notifikasi inquiry baru** (job di antrian):
   - `email_on_inquiry` → Mailable ke `settings.business.email` (atau `ADMIN_NOTIFY_EMAIL`).
   - `wa_on_inquiry` → WhatsApp Cloud API ke `WA_ADMIN_NUMBER` memakai template pesan yang sudah disetujui Meta.
7. **Ringkasan mingguan** (`weekly_report`): scheduler Senin 08.00 WIB, email berisi angka dashboard minggu lalu.
8. **Zona waktu**: `APP_TIMEZONE=Asia/Jakarta`.

---

## 7. Keamanan

- **Rate limit** (`AppServiceProvider::boot` → `RateLimiter::for`):
  `login` 5/menit, `public-inquiry` 5/menit + 30/hari per IP, `portal` 30/menit per IP.
- **Honeypot** `company_website` pada inquiry (lihat 5.2). Bisa ditambah Cloudflare Turnstile nanti.
- **Peran**: middleware `EnsureUserIsAdmin` (cek `role === 'admin'`) di semua `/admin/*`.
- **Token Sanctum**: atur `expiration` (mis. 7 hari) di `config/sanctum.php`.
- **Mass assignment**: pakai `$request->validated()`, jangan `$request->all()`.
- **File**: validasi `mimes` + ukuran, simpan dengan nama acak, jangan pernah eksekusi/serve dari folder yang bisa
  menjalankan PHP. Unduhan lewat signed URL.
- **Jangan bocorkan** `ip_address`, `user_agent`, `notes`, `budget` lewat endpoint publik.
- HTTPS wajib di produksi. CORS hanya domain frontend.

---

## 8. Kerangka kode Laravel

### `routes/api.php`

```php
use App\Http\Controllers\Api\{AuthController, PublicInquiryController, PortalController, DashboardController,
    InquiryController, ClientController, ProjectController, ProjectFileController, InvoiceController, SettingController};

Route::prefix('v1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::prefix('public')->group(function () {
        Route::post('inquiries', [PublicInquiryController::class, 'store'])->middleware('throttle:public-inquiry');
        Route::get('portal/{token}', [PortalController::class, 'show'])->middleware('throttle:portal');
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::post('auth/logout', [AuthController::class, 'logout']);

        Route::prefix('admin')->middleware('admin')->group(function () {
            Route::get('dashboard', DashboardController::class);

            Route::apiResource('inquiries', InquiryController::class)->except(['store']);
            Route::post('inquiries/{inquiry}/convert', [InquiryController::class, 'convert']);

            Route::apiResource('clients', ClientController::class);
            Route::apiResource('projects', ProjectController::class);
            Route::post('projects/{project}/portal-token', [ProjectController::class, 'regenerateToken']);
            Route::scopeBindings()->group(function () {
                Route::post('projects/{project}/files', [ProjectFileController::class, 'store']);
                Route::patch('projects/{project}/files/{file}', [ProjectFileController::class, 'update']);
                Route::delete('projects/{project}/files/{file}', [ProjectFileController::class, 'destroy']);
            });

            Route::apiResource('invoices', InvoiceController::class);
            Route::get('settings', [SettingController::class, 'show']);
            Route::put('settings', [SettingController::class, 'update']);
        });
    });
});
```

### Struktur yang disarankan

```
app/
  Enums/            InquiryStatus, ClientStatus, ProjectStatus, InvoiceStatus, ServiceType, ClientSource
  Http/
    Controllers/Api/   (lihat routes)
    Middleware/        EnsureUserIsAdmin
    Requests/          StoreClientRequest, UpdateClientRequest, StoreProjectRequest, ... (update pakai `sometimes`)
    Resources/         InquiryResource, ClientResource, ProjectResource, ProjectFileResource, InvoiceResource, PortalResource
  Models/            Inquiry, Client, Project, ProjectFile, Invoice, InvoiceItem, Setting
  Jobs/              NotifyNewInquiry
  Mail/              NewInquiryMail, WeeklyReportMail
  Services/          WhatsAppService, InvoiceNumberGenerator
  Filters/           (opsional) trait ApplyListQuery: search, status, sort whitelist, per_page<=100
database/
  migrations/ seeders/ (AdminUserSeeder, SettingSeeder, DemoSeeder dari src/mocks/seed.js)
tests/Feature/       satu file per resource, cek bentuk JSON sesuai dokumen ini
```

### Contoh: controller dengan query daftar standar

```php
class ClientController extends Controller
{
    public function index(Request $request)
    {
        $q = Client::query()
            ->when($request->search, fn ($q, $s) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%$s%")->orWhere('company', 'like', "%$s%")
                ->orWhere('email', 'like', "%$s%")->orWhere('phone', 'like', "%$s%")))
            ->when($request->status, fn ($q, $s) => $q->where('status', $s));

        $sort = ltrim($request->input('sort', '-created_at'), '-');
        abort_unless(in_array($sort, ['created_at', 'name', 'status']), 422, 'Kolom sort tidak valid.');
        $q->orderBy($sort, str_starts_with($request->input('sort', '-'), '-') ? 'desc' : 'asc');

        if ($request->fields === 'id,name,company') {
            return ['data' => $q->get(['id', 'name', 'company'])];
        }
        return ClientResource::collection($q->paginate(min((int) $request->input('per_page', 10), 100)));
    }

    public function store(StoreClientRequest $request)
    {
        return new ClientResource(Client::create($request->validated()));   // 201 otomatis
    }

    public function update(UpdateClientRequest $request, Client $client)
    {
        $client->update($request->validated());
        return new ClientResource($client);
    }

    public function destroy(Client $client)
    {
        $client->delete();
        return response()->noContent();
    }
}
```

### Contoh: cast model

```php
class Project extends Model
{
    use SoftDeletes;
    protected $guarded = ['id', 'portal_token'];
    protected function casts(): array
    {
        return [
            'milestones' => 'array',
            'url_visible' => 'boolean',
            'progress' => 'integer',
            'budget' => 'integer',
            'start_date' => 'date:Y-m-d',
            'due_date' => 'date:Y-m-d',
            'status' => ProjectStatus::class,
        ];
    }
}
```

---

## 9. Menyambungkan ke frontend & checklist uji

1. Jalankan API (`anddev-api.test` di Laragon), migrasi + seeder admin.
2. Di `anddev-web`, buat `.env.local`:
   ```dotenv
   VITE_API_URL=http://anddev-api.test/api/v1
   ```
3. `npm run dev`, buka `http://localhost:5173/admin`. Badge **"Mode demo (mock)"** di topbar harus hilang.

Checklist (semua lewat UI, tanpa ubah kode frontend):

- [ ] Login benar masuk dashboard; salah menampilkan pesan dari API; token kedaluwarsa kembali ke login
- [ ] Dashboard: 5 angka + grafik 6 bulan (bulan ini paling kanan) + 5 inquiry terbaru
- [ ] Kirim form `/kontak` → muncul di Admin › Inquiry dengan status Baru; notifikasi email terkirim
- [ ] Isi honeypot via DevTools → tidak tersimpan
- [ ] Inquiry: ubah status, "Jadikan klien" membuka form klien baru yang sudah terisi
- [ ] Klien: cari, filter, paginasi, tambah, ubah, hapus; error 422 tampil di bawah input yang benar
- [ ] Proyek: tambah dengan klien, URL + "Tampilkan ke klien", tahapan; detail menampilkan semuanya
- [ ] Unggah file (drag & drop), saklar "Klien", hapus; file > 20 MB ditolak
- [ ] Portal `/portal/{token}`: hanya URL/file/invoice yang diizinkan; "Ganti tautan" mematikan tautan lama
- [ ] Invoice: nomor otomatis berurutan, total benar, versi cetak memuat rekening dari Pengaturan
- [ ] Pengaturan tersimpan dan terbaca ulang setelah refresh

---

## 10. Urutan pengerjaan yang disarankan

1. Setup proyek, Sanctum, CORS, middleware admin, `AuthController` → login dari frontend jalan.
2. `POST /public/inquiries` + notifikasi email → **paling bernilai**: lead dari website tersimpan.
3. Inquiry & Klien (CRUD + convert).
4. Proyek + file + portal.
5. Dashboard.
6. Invoice + pengaturan.
7. WhatsApp notification, scheduler overdue & laporan mingguan.
8. Feature test untuk tiap endpoint, deploy (mis. VPS/Forge, atau hosting PHP dengan SSH), lalu isi `VITE_API_URL`
   produksi dan build ulang frontend.
