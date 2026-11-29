// Data contoh untuk mode mock. Semua nama, nomor, dan email di sini fiktif.
const d = (daysAgo, h = 9) => {
  const t = new Date()
  t.setDate(t.getDate() - daysAgo)
  t.setHours(h, 0, 0, 0)
  return t.toISOString()
}
const day = (offset) => d(-offset).slice(0, 10)

export const SEED = {
  users: [{ id: 1, name: "Andrean Ahmad Fauzi", email: "admin@anddev.test", role: "admin" }],

  inquiries: [
    { id: 6, name: "Budi Santoso", contact: "0812-0000-0001", service: "website", package: "Basic", message: "Butuh landing page untuk usaha katering.", source: "website", status: "new", created_at: d(0, 8), updated_at: d(0, 8) },
    { id: 5, name: "Sari Wulandari", contact: "sari@contoh.test", service: "sistem-informasi", package: "Custom", message: "Ingin sistem stok gudang sederhana.", source: "website", status: "contacted", created_at: d(1), updated_at: d(1) },
    { id: 4, name: "Kopi Nusa", contact: "0812-0000-0003", service: "website", package: "Pro", message: "Company profile dengan katalog menu.", source: "website", status: "converted", client_id: 3, created_at: d(2), updated_at: d(2) },
    { id: 3, name: "Dimas Pratama", contact: "dimas@contoh.test", service: "integrasi-api", package: "", message: "Notifikasi pesanan ke WhatsApp.", source: "website", status: "contacted", created_at: d(4), updated_at: d(4) },
    { id: 2, name: "Toko Maju Jaya", contact: "0812-0000-0005", service: "sistem-informasi", package: "Custom", message: "Kasir dan laporan penjualan.", source: "website", status: "converted", client_id: 5, created_at: d(7), updated_at: d(7) },
    { id: 1, name: "Rina Kartika", contact: "rina@contoh.test", service: "konsultasi", package: "", message: "Website lama sering error.", source: "website", status: "archived", created_at: d(20), updated_at: d(20) },
  ],

  clients: [
    { id: 1, name: "Budi Santoso", company: "Katering Budi", email: "budi@contoh.test", phone: "0812-0000-0001", service: "website", source: "website", website: "", status: "lead", notes: "Minta penawaran minggu ini.", created_at: d(0), updated_at: d(0) },
    { id: 2, name: "Sari Wulandari", company: "CV Sari Logistik", email: "sari@contoh.test", phone: "0812-0000-0002", service: "sistem-informasi", source: "website", website: "https://sari-logistik.example", status: "active", notes: "", created_at: d(1), updated_at: d(1) },
    { id: 3, name: "Kopi Nusa", company: "Kopi Nusa", email: "halo@kopinusa.test", phone: "0812-0000-0003", service: "website", source: "referral", website: "https://kopinusa.example", status: "active", notes: "Brand warna cokelat & krem.", created_at: d(2), updated_at: d(2) },
    { id: 4, name: "Dimas Pratama", company: "", email: "dimas@contoh.test", phone: "0812-0000-0004", service: "integrasi-api", source: "whatsapp", website: "", status: "lead", notes: "", created_at: d(4), updated_at: d(4) },
    { id: 5, name: "Toko Maju Jaya", company: "Toko Maju Jaya", email: "admin@majujaya.test", phone: "0812-0000-0005", service: "sistem-informasi", source: "website", website: "", status: "completed", notes: "Maintenance bulanan mulai Januari.", created_at: d(30), updated_at: d(7) },
    { id: 6, name: "Lestari Salon", company: "Lestari Salon", email: "lestari@contoh.test", phone: "0812-0000-0006", service: "website", source: "social", website: "", status: "inactive", notes: "", created_at: d(60), updated_at: d(40) },
  ],

  projects: [
    { id: 1, client_id: 3, title: "Company Profile Kopi Nusa", service: "website", status: "in_progress", progress: 60, start_date: day(-10), due_date: day(14), budget: 0, url: "https://staging.kopinusa.example", url_visible: true, description: "Website 5 halaman dengan katalog menu.", portal_token: "demo-kopinusa", files: [], milestones: [{ title: "Desain disetujui", done: true }, { title: "Halaman utama", done: true }, { title: "Katalog menu", done: false }, { title: "Rilis", done: false }], created_at: d(10), updated_at: d(0) },
    { id: 2, client_id: 2, title: "Sistem Stok Gudang", service: "sistem-informasi", status: "planning", progress: 10, start_date: day(3), due_date: day(60), budget: 0, url: "", url_visible: false, description: "Pencatatan barang masuk/keluar dan laporan stok.", portal_token: "demo-sari", files: [], milestones: [{ title: "Analisis kebutuhan", done: false }], created_at: d(1), updated_at: d(1) },
    { id: 3, client_id: 5, title: "Kasir & Laporan Penjualan", service: "sistem-informasi", status: "completed", progress: 100, start_date: day(-45), due_date: day(-7), budget: 0, url: "https://kasir.majujaya.example", url_visible: true, description: "Aplikasi kasir dengan laporan harian.", portal_token: "demo-majujaya", files: [], milestones: [{ title: "Rilis", done: true }], created_at: d(45), updated_at: d(7) },
    { id: 4, client_id: 4, title: "Notifikasi Pesanan WhatsApp", service: "integrasi-api", status: "review", progress: 85, start_date: day(-14), due_date: day(3), budget: 0, url: "", url_visible: false, description: "Kirim notifikasi status pesanan ke pelanggan.", portal_token: "demo-dimas", files: [], milestones: [], created_at: d(14), updated_at: d(2) },
  ],

  invoices: [
    { id: 1, number: "INV-2026-0001", client_id: 5, project_id: 3, issue_date: day(-30), due_date: day(-16), status: "paid", items: [{ description: "Uang muka 50%", qty: 1, price: 0 }], notes: "", created_at: d(30), updated_at: d(16) },
    { id: 2, number: "INV-2026-0002", client_id: 3, project_id: 1, issue_date: day(-5), due_date: day(9), status: "sent", items: [{ description: "Uang muka 50%", qty: 1, price: 0 }], notes: "TODO: isi nominal", created_at: d(5), updated_at: d(5) },
  ],

  settings: [
    {
      id: 1,
      profile: { name: "Andrean Ahmad Fauzi", email: "admin@anddev.test" },
      business: { whatsapp: "", email: "", response_hours: "", address: "" },
      invoice: { bank_name: "", bank_account: "", bank_holder: "", prefix: "INV" },
      notifications: { email_on_inquiry: true, wa_on_inquiry: false, weekly_report: false },
    },
  ],
}
