import { Gamepad2, Globe, Server, Wrench } from "lucide-react"

export const SERVICES = [
  {
    id: "game-dev",
    icon: Gamepad2,
    title: "Game 2D & 3D Full-Cycle",
    short: "Pengembangan game orisinal maupun pesanan klien dari konsep, mekanik, hingga rilis ke store.",
    long: "Produksi game utuh untuk PC (Steam / itch.io) dan Mobile (Android / iOS) menggunakan Unity, Godot, atau Unreal Engine.",
    deliverables: [
      "Game Design Document (GDD) & playable prototype",
      "Pemrograman gameplay, AI, UI/UX, dan audio integration",
      "Optimasi performa 60fps untuk target perangkat",
      "Persiapan build & publikasi ke Steam, itch.io, atau Play Store",
    ],
  },
  {
    id: "web-gamifikasi",
    icon: Globe,
    title: "WebGL / HTML5 & Gamifikasi",
    short: "Mini-game interaktif di browser untuk kampanye brand, edukasi, maupun onboarding pengguna.",
    long: "Pengalaman bermain langsung di browser tanpa instalasi, ringan di HP dan desktop.",
    deliverables: [
      "Game HTML5 / WebGL ringan dengan loading cepat",
      "Sistem leaderboard, poin, badge, dan reward",
      "Integrasi dengan website, event, atau API perusahaan",
      "Analitik sesi pemain & anti-cheat dasar",
    ],
  },
  {
    id: "multiplayer-backend",
    icon: Server,
    title: "Multiplayer & Game Backend",
    short: "Sinkronisasi real-time, cloud save, leaderboard, dan server API untuk game online.",
    long: "Infrastruktur backend yang rapi untuk game multiplayer, live-ops, dan penyimpanan progres pemain.",
    deliverables: [
      "Arsitektur multiplayer / matchmaking atau turn-based",
      "Cloud save, autentikasi pemain, dan inventory API",
      "Integrasi in-app purchase (IAP) & iklan (AdMob/Unity Ads)",
      "Dashboard admin untuk pantau pemain & konten",
    ],
  },
  {
    id: "porting-optimasi",
    icon: Wrench,
    title: "Co-Dev, Porting & Optimasi",
    short: "Bantu selesaikan proyek game, porting antar-platform, atau perbaiki FPS drop & bug.",
    long: "Untuk studio atau tim yang butuh tambahan tenaga teknis, porting ke mobile/web, atau profiling performa.",
    deliverables: [
      "Profiling CPU/GPU, draw-call, dan memori",
      "Porting proyek Unity/Godot ke Android, iOS, PC, atau WebGL",
      "Refaktor sistem yang macet & perbaikan bug kritis",
      "Dukungan patch dan update pasca-rilis",
    ],
  },
]

// Opsi layanan di form kontak dan admin (value tetap mengikuti kontrak enum API backend)
export const SERVICE_OPTIONS = [
  { value: "website", label: "Game 2D / 3D Full-Cycle" },
  { value: "integrasi-api", label: "WebGL / HTML5 & Gamifikasi" },
  { value: "sistem-informasi", label: "Multiplayer & Game Backend" },
  { value: "konsultasi", label: "Co-Dev, Porting & Optimasi" },
  { value: "lainnya", label: "Kolaborasi / Belum tahu, mau diskusi dulu" },
]

export const serviceLabel = (v) => SERVICE_OPTIONS.find((o) => o.value === v)?.label ?? v ?? "-"

// price: isi string seperti "Mulai Rp 5 jt" bila sudah siap. Biarkan "TODO:..." agar tampil sebagai pengingat.
export const PLANS = [
  {
    id: "Basic",
    title: "Playable Prototype / Mini-Game",
    subtitle: "Cocok untuk validasi mekanik, pitch publisher, atau kampanye brand",
    price: "TODO: kisaran harga Prototype",
    features: [
      "Core gameplay loop & 1-3 level/scene",
      "Target PC, WebGL (browser), atau Android",
      "Placeholder atau aset 2D/3D yang disepakati",
      "Build siap uji coba + source code",
      "1 putaran revisi mekanik",
    ],
    cta: "Pilih Prototype",
  },
  {
    id: "Pro",
    title: "Full Indie / Commercial Game",
    subtitle: "Produksi game utuh siap rilis ke Steam, itch.io, atau Mobile Store",
    price: "TODO: kisaran harga Full Game",
    featured: true,
    features: [
      "Desain gameplay lengkap, UI/HUD, audio & polish",
      "Save system, achievement, & pengaturan grafis/kontrol",
      "Optimasi performa target PC / Mobile / WebGL",
      "Bantuan halaman store & build rilis",
      "2 putaran milestone review + dukungan pasca-rilis",
    ],
    cta: "Pilih Full Game",
  },
  {
    id: "Custom",
    title: "Co-Dev / Multiplayer / Gamifikasi",
    subtitle: "Dirancang sesuai kebutuhan studio, publisher, atau perusahaan",
    price: "Sesuai lingkup",
    features: [
      "Rancangan arsitektur game, backend, atau gamifikasi",
      "Integrasi multiplayer, leaderboard, IAP, atau API eksternal",
      "Porting antar-platform & optimasi frame rate",
      "Pengembangan per-sprint dengan build demo rutin",
      "Opsi dukungan Live-Ops & maintenance bulanan",
    ],
    cta: "Diskusikan Custom",
  },
]

export const STEPS = [
  { title: "Konsep & GDD", text: "Kita matangkan core loop, genre, target platform, dan cakupan proyek." },
  { title: "Prototype", text: "Bangun versi playable secepat mungkin untuk menguji rasa bermain (game feel)." },
  { title: "Produksi & Polish", text: "Pengembangan konten, visual, audio, VFX, dan optimasi FPS tiap sprint." },
  { title: "Rilis & Live-Ops", text: "Peluncuran ke Steam, itch.io, Play Store, atau Web, plus patch berkala." },
]

export const STACK = [
  "Unity",
  "Godot",
  "Unreal Engine",
  "C# / GDScript / C++",
  "WebGL / HTML5",
  "PC (Steam & itch.io)",
  "Android & iOS",
  "Multiplayer & REST API",
  "Shader & VFX",
]
