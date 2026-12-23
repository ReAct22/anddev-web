import {
  LayoutDashboard,
  Inbox,
  Package,
  BriefcaseBusiness,
  Gamepad2,
  Kanban,
  Globe,
  Users,
  FolderKanban,
  Receipt,
  Settings,
  LayoutTemplate,
  Languages,
  Megaphone,
  MessagesSquare,
  UserCog,
} from "lucide-react"

/**
 * Menu panel admin, dikelompokkan menurut dua lini AndDev: jasa untuk klien dan game.
 * `module` = nama hak akses di backend (app/Enums/Module.php). Tanpa `module` = semua akun, `admin` = khusus admin.
 */
export const MENU_GROUPS = [
  { items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true }] },
  {
    label: "Klien",
    items: [
      { to: "/admin/inquiries", module: "inquiries", label: "Pesan Masuk", icon: Inbox },
      { to: "/admin/crm", module: "crm", label: "CRM", icon: MessagesSquare },
      { to: "/admin/clients", module: "clients", label: "Klien", icon: Users },
      { to: "/admin/projects", module: "projects", label: "Proyek", icon: FolderKanban },
      { to: "/admin/invoices", module: "invoices", label: "Invoice", icon: Receipt },
    ],
  },
  {
    label: "Game",
    items: [
      { to: "/admin/planner", module: "planner", label: "Planner", icon: Kanban },
      { to: "/admin/portfolios", module: "portfolios", label: "Showcase Game", icon: BriefcaseBusiness },
      { to: "/admin/landing-pages", module: "game-sites", label: "Landing Page", icon: Globe },
      { to: "/admin/products", module: "products", label: "Rilis & Aset", icon: Package },
    ],
  },
  {
    label: "Situs",
    items: [
      { to: "/admin/pages", module: "landing-pages", label: "Landing Page Builder", icon: LayoutTemplate },
      { to: "/admin/promo", module: "promo", label: "Sosmed & Iklan", icon: Megaphone },
      { to: "/admin/studio", module: "studio", label: "Studio", icon: Gamepad2 },
      { to: "/admin/translations", module: "translations", label: "Terjemahan", icon: Languages },
      { to: "/admin/settings", module: "settings", label: "Pengaturan", icon: Settings },
      { to: "/admin/users", admin: true, label: "Akun & Akses", icon: UserCog },
    ],
  },
]

/** Kelompok modul yang bisa dicentang untuk staf */
export const MODULE_GROUPS = MENU_GROUPS.map((g) => ({ label: g.label, items: g.items.filter((m) => m.module) })).filter((g) => g.items.length)
export const MODULES = MODULE_GROUPS.flatMap((g) => g.items)
