import { NavLink, Outlet, useLocation, useNavigate } from "react-router"
import { LayoutDashboard, Inbox, Package, BriefcaseBusiness, Gamepad2, Kanban, Globe, Users, FolderKanban, Receipt, Settings, LogOut, ExternalLink, ChevronsUpDown, LayoutTemplate, Languages, Megaphone, MessagesSquare } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TooltipProvider } from "@/components/ui/tooltip"
import { LogoMark } from "@/components/brand"
import { ThemeToggle } from "@/components/site/chrome"
import { useAuth } from "@/lib/auth"
import { initials } from "@/lib/format"

// Dikelompokkan menurut dua lini AndDev: jasa untuk klien dan game
const GROUPS = [
  { items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true }] },
  {
    label: "Klien",
    items: [
      { to: "/admin/inquiries", label: "Pesan Masuk", icon: Inbox },
      { to: "/admin/crm", label: "CRM", icon: MessagesSquare },
      { to: "/admin/clients", label: "Klien", icon: Users },
      { to: "/admin/projects", label: "Proyek", icon: FolderKanban },
      { to: "/admin/invoices", label: "Invoice", icon: Receipt },
    ],
  },
  {
    label: "Game",
    items: [
      { to: "/admin/planner", label: "Planner", icon: Kanban },
      { to: "/admin/portfolios", label: "Showcase Game", icon: BriefcaseBusiness },
      { to: "/admin/landing-pages", label: "Landing Page", icon: Globe },
      { to: "/admin/products", label: "Rilis & Aset", icon: Package },
    ],
  },
  {
    label: "Situs",
    items: [
      { to: "/admin/pages", label: "Landing Page Builder", icon: LayoutTemplate },
      { to: "/admin/promo", label: "Sosmed & Iklan", icon: Megaphone },
      { to: "/admin/studio", label: "Studio", icon: Gamepad2 },
      { to: "/admin/translations", label: "Terjemahan", icon: Languages },
      { to: "/admin/settings", label: "Pengaturan", icon: Settings },
    ],
  },
]
const MENU = GROUPS.flatMap((g) => g.items)

function NavMenu({ current }) {
  const { setOpenMobile } = useSidebar()
  return GROUPS.map((g) => (
    <SidebarGroup key={g.label ?? "utama"} className="py-1">
      {g.label && <SidebarGroupLabel>{g.label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {g.items.map((m) => (
            <SidebarMenuItem key={m.to}>
              <SidebarMenuButton asChild isActive={current?.to === m.to} tooltip={m.label}>
                {/* Di HP sidebar menutupi halaman, jadi ditutup setelah menu dipilih */}
                <NavLink to={m.to} end={m.end} onClick={() => setOpenMobile(false)}>
                  <m.icon />
                  <span>{m.label}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ))
}

function UserMenu() {
  const { user, logout } = useAuth()
  const { setOpenMobile } = useSidebar()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg">
          <Avatar className="size-8">
            <AvatarFallback>{initials(user?.name)}</AvatarFallback>
          </Avatar>
          <span className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user?.name}</span>
            <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
          </span>
          <ChevronsUpDown className="ml-auto size-4" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-56">
        <DropdownMenuLabel>Akun</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => {
            setOpenMobile(false)
            navigate("/admin/settings")
          }}>
          <Settings /> Pengaturan
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/" target="_blank" rel="noopener">
            <ExternalLink /> Lihat website
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={async () => {
            await logout()
            navigate("/admin/login")
          }}
        >
          <LogOut /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function AdminLayout() {
  const { pathname } = useLocation()
  const current = [...MENU].reverse().find((m) => (m.end ? pathname === m.to : pathname.startsWith(m.to)))
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild>
                  <NavLink to="/admin">
                    <LogoMark className="size-8" />
                    <span className="grid text-left leading-tight">
                      <span className="font-heading font-bold">AndDev</span>
                      <span className="text-xs text-muted-foreground">Panel admin</span>
                    </span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <NavMenu current={current} />
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <UserMenu />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur print:hidden">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mx-1 h-5 self-center!" />
            <span className="text-sm font-medium">{current?.label}</span>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle />
            </div>
          </header>
          <main id="main" className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
