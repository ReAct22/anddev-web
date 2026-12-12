// Layanan AndDev: dua kelompok sesuai dua pintu di DESIGN.md.
// `id` dipakai sebagai anchor (/layanan#id). `service` adalah nilai enum yang dikirim ke API (README-API.md).

export const WEB_SERVICES = [
  {
    id: "website",
    service: "website",
    title: "Website dan landing page",
    short: "Company profile, halaman produk, atau landing page kampanye.",
    long: "Halaman yang cepat dibuka di HP, jelas isinya, dan mengarahkan pengunjung untuk menghubungi Anda.",
    deliverables: [
      "Desain khusus sesuai identitas bisnis",
      "Tombol WhatsApp dan form kontak",
      "SEO dasar: judul, deskripsi, struktur halaman",
      "Bantuan pemasangan domain dan hosting",
    ],
  },
  {
    id: "sistem-informasi",
    service: "sistem-informasi",
    title: "Sistem informasi custom",
    short: "Aplikasi web untuk merapikan kerja internal: data pelanggan, absensi, persetujuan, laporan.",
    long: "Aplikasi berbasis Laravel yang mengikuti alur kerja Anda, menggantikan catatan manual dan file Excel yang tercecer.",
    deliverables: [
      "Analisis alur kerja dan rancangan fitur",
      "Akun pengguna, hak akses, dan persetujuan bertingkat",
      "Dashboard dan laporan yang bisa diunduh",
      "Dokumentasi singkat dan pelatihan pemakaian",
    ],
  },
  {
    id: "integrasi-api",
    service: "integrasi-api",
    title: "Integrasi API dan bot",
    short: "Menghubungkan sistem Anda dengan WhatsApp Business API atau layanan lain.",
    long: "Data berpindah otomatis antar sistem, jadi tim Anda tidak perlu menyalinnya satu per satu.",
    deliverables: [
      "WhatsApp Business API dan bot otomatis",
      "Sambungan ke sistem atau layanan pihak ketiga",
      "Notifikasi dan sinkronisasi data",
      "Penanganan galat dan pencatatan log",
    ],
  },
  {
    id: "konsultasi",
    service: "konsultasi",
    title: "Konsultasi dan perawatan",
    short: "Untuk sistem yang sudah berjalan, atau ide yang belum matang.",
    long: "Kami tinjau kebutuhan atau sistem Anda, lalu bantu memperbaiki, menambah, atau merawatnya.",
    deliverables: [
      "Tinjauan kebutuhan dan saran teknologi",
      "Perbaikan bug dan penambahan fitur",
      "Pembaruan keamanan dan backup",
    ],
  },
]

export const GAME_SERVICES = [
  {
    id: "game-dev",
    service: "game",
    title: "Game pesanan",
    short: "Game 2D atau 3D dari konsep sampai build yang siap dirilis.",
    long: "Kami mulai dari prototype yang bisa dimainkan. Kalau intinya sudah seru, baru konten dan visualnya dikerjakan penuh.",
    deliverables: ["Dokumen desain game dan prototype", "Gameplay, musuh, antarmuka, dan audio", "Build rilis dan bantuan halaman toko"],
  },
  {
    id: "web-gamifikasi",
    service: "game",
    title: "Mini-game web dan gamifikasi",
    short: "Game ringan di browser untuk kampanye, edukasi, atau acara.",
    long: "Dimainkan langsung dari tautan, tanpa instalasi.",
    deliverables: ["Game yang berjalan di browser HP dan desktop", "Poin, papan peringkat, dan hadiah", "Sambungan ke website atau API Anda"],
  },
  {
    id: "multiplayer-backend",
    service: "game",
    title: "Backend game",
    short: "Akun pemain, penyimpanan progres, papan peringkat, dan panel admin.",
    long: "Server dan API di belakang game Anda.",
    deliverables: ["Login pemain dan cloud save", "API papan peringkat dan inventori", "Panel admin untuk konten dan pemain"],
  },
  {
    id: "porting-optimasi",
    service: "game",
    title: "Porting dan perbaikan",
    short: "Bantuan teknis untuk proyek Unity yang macet atau perlu pindah platform.",
    long: "Untuk studio atau tim yang butuh tambahan tenaga.",
    deliverables: ["Perbaikan bug dan frame rate yang turun", "Pindah platform ke PC, Android, atau web", "Perapian kode yang sulit dikembangkan"],
  },
]

export const SERVICES = [...WEB_SERVICES, ...GAME_SERVICES]

// Opsi layanan di form kontak dan admin. Nilai harus sama dengan enum ServiceType di API.
export const SERVICE_OPTIONS = [
  { value: "website", label: "Website / landing page" },
  { value: "sistem-informasi", label: "Sistem informasi custom" },
  { value: "integrasi-api", label: "Integrasi API / bot" },
  { value: "konsultasi", label: "Konsultasi / perawatan" },
  { value: "game", label: "Game / gamifikasi" },
  { value: "lainnya", label: "Belum tahu, mau diskusi dulu" },
]

export const serviceLabel = (v) => SERVICE_OPTIONS.find((o) => o.value === v)?.label ?? v ?? "-"

// Paket web. `id` adalah nilai enum paket di API.
// price: isi misalnya "Mulai Rp 1,5 jt" bila sudah mau ditampilkan. Selama "TODO:", pengunjung melihat "Harga lewat penawaran".
export const PLANS = [
  {
    id: "Basic",
    service: "website",
    title: "Landing page",
    subtitle: "Satu halaman untuk satu produk, jasa, atau kampanye.",
    price: "TODO: harga Landing page",
    time: "5 sampai 7 hari kerja",
    features: ["Desain responsif", "Tombol WhatsApp dan form kontak", "SEO dasar", "2 kali revisi"],
  },
  {
    id: "Pro",
    service: "website",
    title: "Company profile",
    subtitle: "Sampai 5 halaman, isinya bisa Anda ubah sendiri.",
    price: "TODO: harga Company profile",
    time: "10 sampai 14 hari kerja",
    features: ["Panel admin untuk mengubah konten", "Google Maps dan media sosial", "3 kali revisi"],
  },
  {
    id: "Custom",
    service: "sistem-informasi",
    title: "Sistem custom",
    subtitle: "Dirancang dari alur kerja Anda.",
    price: "TODO: harga Sistem custom",
    time: "4 sampai 8 minggu",
    features: ["Dashboard, hak akses, dan laporan", "Integrasi API", "Source code menjadi milik Anda"],
  },
]

// Alur kerja, sama dengan yang tertulis di proposal AndDev
export const STEPS = [
  { title: "Konsultasi gratis", text: "Anda cerita kebutuhannya, kami tanya balik sampai jelas." },
  { title: "Penawaran dan uang muka", text: "Lingkup, waktu, dan biaya tertulis sebelum pengerjaan dimulai." },
  { title: "Desain dan pengembangan", text: "Dikerjakan bertahap. Anda melihat hasilnya selama proses berjalan." },
  { title: "Tinjauan dan revisi", text: "Anda mencoba, kami perbaiki sesuai jatah revisi yang disepakati." },
  { title: "Rilis dan serah terima", text: "Situs atau aplikasi tayang, akses dan panduannya diserahkan." },
]

export const STACK = ["Laravel", "PHP", "React", "JavaScript", "MySQL", "REST API", "WhatsApp Business API", "Unity", "C#"]
