import { Code2, Database, Bot, Wrench } from "lucide-react"

export const SERVICES = [
  {
    id: "website",
    icon: Code2,
    title: "Website & Landing Page",
    short: "Company profile dan halaman produk yang cepat, responsif, dan enak dilihat.",
    long: "Company profile, halaman produk, atau portofolio yang cepat dan nyaman di HP.",
    deliverables: [
      "Desain responsif dan bersih, sesuai identitas bisnis",
      "Tombol WhatsApp dan form kontak",
      "Dasar SEO (judul, deskripsi, struktur halaman)",
      "Bantuan pemasangan domain dan hosting",
    ],
  },
  {
    id: "sistem-informasi",
    icon: Database,
    title: "Sistem Informasi Custom",
    short: "Aplikasi berbasis Laravel untuk operasional: CRM, absensi, approval, dan lainnya.",
    long: "Aplikasi web berbasis Laravel untuk merapikan proses kerja internal.",
    deliverables: [
      "Analisis alur kerja dan rancangan fitur",
      "Manajemen pengguna, hak akses, dan approval bertingkat",
      "Dashboard dan laporan yang bisa diunduh",
      "Dokumentasi singkat dan pelatihan penggunaan",
    ],
  },
  {
    id: "integrasi-api",
    icon: Bot,
    title: "Integrasi API & Bot",
    short: "Hubungkan sistem Anda dengan WhatsApp Business API, chatbot, dan layanan pihak ketiga.",
    long: "Menghubungkan sistem Anda dengan layanan lain agar kerja tidak manual.",
    deliverables: [
      "WhatsApp Business API dan bot otomatis",
      "Integrasi dengan sistem atau layanan pihak ketiga",
      "Notifikasi dan sinkronisasi data",
      "Penanganan error dan pencatatan log",
    ],
  },
  {
    id: "konsultasi",
    icon: Wrench,
    title: "Konsultasi & Maintenance",
    short: "Analisis kebutuhan, perbaikan bug, dan perawatan sistem yang sudah berjalan.",
    long: "Untuk sistem yang sudah berjalan atau ide yang belum matang.",
    deliverables: [
      "Review kebutuhan dan rekomendasi teknologi",
      "Perbaikan bug dan penambahan fitur",
      "Pembaruan keamanan dan backup",
      "Dukungan setelah rilis",
    ],
  },
]

// Opsi layanan di form kontak dan admin (nilai = key yang dikirim ke API)
export const SERVICE_OPTIONS = [
  { value: "website", label: "Website / Landing Page" },
  { value: "sistem-informasi", label: "Sistem Informasi Custom" },
  { value: "integrasi-api", label: "Integrasi API / Bot" },
  { value: "konsultasi", label: "Konsultasi / Maintenance" },
  { value: "lainnya", label: "Belum tahu, mau diskusi dulu" },
]

export const serviceLabel = (v) => SERVICE_OPTIONS.find((o) => o.value === v)?.label ?? v ?? "-"

// price: isi string seperti "Mulai Rp 1,5 jt" bila sudah siap. Biarkan "TODO:..." agar tampil sebagai pengingat.
export const PLANS = [
  {
    id: "Basic",
    title: "Landing page",
    subtitle: "Cocok untuk bisnis yang baru mulai online",
    price: "TODO: kisaran harga Basic",
    features: [
      "1 halaman (atau hingga 3 bagian)",
      "Responsif dan cepat",
      "Tombol WhatsApp dan form kontak",
      "Setup domain dan hosting",
      "1 putaran revisi",
    ],
    cta: "Pilih Basic",
  },
  {
    id: "Pro",
    title: "Website multi-halaman",
    subtitle: "Untuk bisnis yang ingin tampil lebih serius",
    price: "TODO: kisaran harga Pro",
    featured: true,
    features: [
      "Hingga 6 halaman, desain khusus",
      "Animasi halus dan SEO dasar",
      "Blog atau katalog produk sederhana",
      "Panel pengelola konten",
      "2 putaran revisi, 1 bulan dukungan",
    ],
    cta: "Pilih Pro",
  },
  {
    id: "Custom",
    title: "Sistem informasi / integrasi",
    subtitle: "Dirancang dari alur kerja Anda",
    price: "Sesuai lingkup",
    features: [
      "Analisis kebutuhan dan rancangan fitur",
      "Aplikasi Laravel dengan hak akses",
      "Integrasi WhatsApp API atau sistem lain",
      "Pengembangan bertahap, demo tiap tahap",
      "Paket maintenance bulanan opsional",
    ],
    cta: "Diskusikan Custom",
  },
]

export const STEPS = [
  { title: "Diskusi", text: "Kita bahas masalah dan target bisnis Anda." },
  { title: "Rancang", text: "Saya susun alur, fitur, dan estimasi waktu." },
  { title: "Bangun", text: "Pengembangan bertahap dengan update berkala." },
  { title: "Rilis & Rawat", text: "Peluncuran, pelatihan singkat, dan dukungan lanjutan." },
]

export const STACK = ["Laravel", "PHP", "JavaScript", "React", "Blade", "REST API", "WhatsApp Business API", "MySQL", "Tailwind CSS"]
